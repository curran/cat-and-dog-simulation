import { Backyard, BuildingRect } from "./entities/backyard";
import { Cat } from "./entities/cat";
import { Dog } from "./entities/dog";

const CAT_CHASE_INTERVAL = 5;
const CAT_CHASE_DURATION = 1;
const DOG_INTRO_TIME = 5;
const CAT_RADIUS = 24;
const DOG_RADIUS = 36;

export class Simulation {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private backyard: Backyard;
  private cats: [Cat, Cat];
  private dog: Dog;

  private elapsed = 0;
  private lastTimestamp: number | null = null;

  private catChaseTimer = 0;
  private catChaseActive = false;
  private catChaseTimeLeft = 0;
  private chaserIndex = 0;

  private dogIntroduced = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not get 2D context");
    this.ctx = ctx;

    this.backyard = new Backyard(0, 0, canvas.width, canvas.height);
    const inner = this.backyard.inner;
    const cx = (inner.left + inner.right) / 2;
    const cy = (inner.top + inner.bottom) / 2;

    this.cats = [
      new Cat(cx - 120, cy, false, "Onyx"),
      new Cat(cx + 120, cy, true,  "Taylor"),
    ];

    this.dog = new Dog(canvas.width / 2, canvas.height / 2);
  }

  start(): void {
    requestAnimationFrame(this.loop.bind(this));
  }

  private loop(timestamp: number): void {
    if (this.lastTimestamp === null) this.lastTimestamp = timestamp;
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;
    this.elapsed += dt;

    this.update(dt);
    this.draw();

    requestAnimationFrame(this.loop.bind(this));
  }

  private update(dt: number): void {
    const inner = this.backyard.inner;
    const buildings = this.backyard.buildings;
    const [catA, catB] = this.cats;

    // --- Dog intro ---
    if (!this.dogIntroduced && this.elapsed >= DOG_INTRO_TIME) {
      this.dogIntroduced = true;
      const edge = Math.floor(Math.random() * 4);
      let dx: number, dy: number;
      if (edge === 0)      { dx = inner.left + Math.random() * (inner.right - inner.left); dy = inner.top; }
      else if (edge === 1) { dx = inner.right;  dy = inner.top + Math.random() * (inner.bottom - inner.top); }
      else if (edge === 2) { dx = inner.left + Math.random() * (inner.right - inner.left); dy = inner.bottom; }
      else                 { dx = inner.left;   dy = inner.top + Math.random() * (inner.bottom - inner.top); }
      this.dog.x = dx;
      this.dog.y = dy;
      this.dog.activate();
    }

    // --- Cat-chase timer ---
    if (!this.catChaseActive) {
      this.catChaseTimer += dt;
      if (this.catChaseTimer >= CAT_CHASE_INTERVAL) {
        this.catChaseTimer = 0;
        this.catChaseActive = true;
        this.catChaseTimeLeft = CAT_CHASE_DURATION;
        this.chaserIndex = Math.random() < 0.5 ? 0 : 1;
        this.cats[this.chaserIndex].state = "chasing";
        this.cats[1 - this.chaserIndex].state = "fleeing";
      }
    } else {
      this.catChaseTimeLeft -= dt;
      if (this.catChaseTimeLeft <= 0) {
        this.catChaseActive = false;
        catA.state = "wander";
        catB.state = "wander";
      }
    }

    // --- Update cats ---
    const DOG_FLEE_RADIUS = 400;
    const DOG_PANIC_RADIUS = 120;
    const PANIC_SPEED = 520;
    for (let i = 0; i < 2; i++) {
      const cat = this.cats[i];
      if (this.dog.active) {
        const ddx = cat.x - this.dog.x;
        const ddy = cat.y - this.dog.y;
        const dogDist = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dogDist < DOG_FLEE_RADIUS) {
          const speed = dogDist < DOG_PANIC_RADIUS ? PANIC_SPEED : undefined;
          cat.state = "fleeing";
          cat.update(dt, inner, null, this.dog, speed);
          resolveBuildings(cat, buildings, CAT_RADIUS);
          continue;
        }
      }
      if (cat.state === "chasing") {
        cat.update(dt, inner, this.cats[1 - i], null);
      } else if (cat.state === "fleeing") {
        cat.update(dt, inner, null, this.cats[1 - i]);
      } else {
        cat.update(dt, inner, null, null);
      }
      resolveBuildings(cat, buildings, CAT_RADIUS);
    }

    // --- Dog chases nearest cat ---
    if (this.dog.active) {
      const d0 = dist(this.dog, catA);
      const d1 = dist(this.dog, catB);
      this.dog.update(dt, inner, d0 < d1 ? catA : catB);
      resolveBuildings(this.dog, buildings, DOG_RADIUS);
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.backyard.draw(ctx);
    this.dog.draw(ctx);
    for (const cat of this.cats) cat.draw(ctx);

    // Labels
    ctx.textAlign = "center";
    ctx.font = "bold 16px sans-serif";
    for (const cat of this.cats) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillText(cat.name, cat.x, cat.y - 32);
    }
    if (this.dog.active) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillText("Dearie", this.dog.x, this.dog.y - 46);
    }

    if (!this.dogIntroduced) {
      const remaining = Math.ceil(DOG_INTRO_TIME - this.elapsed);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(`🐶 Dearie arrives in ${remaining}s`, this.canvas.width / 2, 30);
    }
  }
}

/** Push animal out of any building it has entered. Updates position, velocity, and angle. */
function resolveBuildings(
  animal: { x: number; y: number; vx: number; vy: number; angle: number },
  buildings: BuildingRect[],
  radius: number
): void {
  for (const b of buildings) {
    const left   = b.x - radius;
    const right  = b.x + b.w + radius;
    const top    = b.y - radius;
    const bottom = b.y + b.h + radius;

    if (animal.x > left && animal.x < right && animal.y > top && animal.y < bottom) {
      // Find the shortest push-out axis
      const dLeft   = animal.x - left;
      const dRight  = right  - animal.x;
      const dTop    = animal.y - top;
      const dBottom = bottom - animal.y;
      const minDist = Math.min(dLeft, dRight, dTop, dBottom);

      if (minDist === dLeft)   { animal.x = left;   animal.vx = -Math.abs(animal.vx); }
      else if (minDist === dRight)  { animal.x = right;  animal.vx =  Math.abs(animal.vx); }
      else if (minDist === dTop)    { animal.y = top;     animal.vy = -Math.abs(animal.vy); }
      else                          { animal.y = bottom;  animal.vy =  Math.abs(animal.vy); }

      animal.angle = Math.atan2(animal.vy, animal.vx);
    }
  }
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}
