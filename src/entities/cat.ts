export type CatState = "wander" | "chasing" | "fleeing";

const WANDER_SPEED = 120;
const CHASE_SPEED = 260;
const FLEE_SPEED = 300;
const TURN_RATE = 4;
/** How often (seconds) to inject a random angle kick while fleeing the dog */
const JITTER_INTERVAL = 0.35;
/** Max random angular kick in radians (~±75°) */
const JITTER_AMP = 1.3;

export class Cat {
  x: number;
  y: number;
  vx: number;
  vy: number;
  state: CatState = "wander";
  name: string;
  striped: boolean;
  angle: number; // public for external collision correction

  private jitterTimer = 0;

  constructor(x: number, y: number, striped: boolean, name: string) {
    this.x = x;
    this.y = y;
    this.striped = striped;
    this.name = name;
    this.angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(this.angle) * WANDER_SPEED;
    this.vy = Math.sin(this.angle) * WANDER_SPEED;
  }

  update(
    dt: number,
    bounds: { left: number; top: number; right: number; bottom: number },
    target?: { x: number; y: number } | null,
    flee?: { x: number; y: number } | null,
    fleeSpeedOverride?: number
  ): void {
    if (this.state === "wander") {
      this.angle += (Math.random() - 0.5) * 2 * dt;
      this.vx = Math.cos(this.angle) * WANDER_SPEED;
      this.vy = Math.sin(this.angle) * WANDER_SPEED;
      this.jitterTimer = 0;
    } else if (this.state === "chasing" && target) {
      this.steerToward(target.x, target.y, CHASE_SPEED, dt);
      this.jitterTimer = 0;
    } else if (this.state === "fleeing" && flee) {
      const speed = fleeSpeedOverride ?? FLEE_SPEED;
      // Steer away from threat
      this.steerAway(flee.x, flee.y, speed, dt);
      // Periodically inject a random angular kick to break chase loops
      this.jitterTimer += dt;
      if (this.jitterTimer >= JITTER_INTERVAL) {
        this.jitterTimer = 0;
        this.angle += (Math.random() - 0.5) * 2 * JITTER_AMP;
        this.vx = Math.cos(this.angle) * speed;
        this.vy = Math.sin(this.angle) * speed;
      }
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.bounceOffWalls(bounds);
  }

  private steerToward(tx: number, ty: number, speed: number, dt: number): void {
    const dx = tx - this.x;
    const dy = ty - this.y;
    this.angle = lerpAngle(this.angle, Math.atan2(dy, dx), TURN_RATE * dt);
    this.vx = Math.cos(this.angle) * speed;
    this.vy = Math.sin(this.angle) * speed;
  }

  private steerAway(fx: number, fy: number, speed: number, dt: number): void {
    const dx = this.x - fx;
    const dy = this.y - fy;
    this.angle = lerpAngle(this.angle, Math.atan2(dy, dx), TURN_RATE * dt);
    this.vx = Math.cos(this.angle) * speed;
    this.vy = Math.sin(this.angle) * speed;
  }

  private bounceOffWalls(b: { left: number; top: number; right: number; bottom: number }): void {
    if (this.x < b.left)   { this.x = b.left;   this.vx =  Math.abs(this.vx); this.angle = Math.atan2(this.vy, this.vx); }
    if (this.x > b.right)  { this.x = b.right;  this.vx = -Math.abs(this.vx); this.angle = Math.atan2(this.vy, this.vx); }
    if (this.y < b.top)    { this.y = b.top;     this.vy =  Math.abs(this.vy); this.angle = Math.atan2(this.vy, this.vx); }
    if (this.y > b.bottom) { this.y = b.bottom;  this.vy = -Math.abs(this.vy); this.angle = Math.atan2(this.vy, this.vx); }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const r = 24;
    const baseColor = this.striped ? "#a0724a" : "#111111";
    const earInner  = this.striped ? "#e8c090" : "#444444";

    // Tail
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.bezierCurveTo(-r - 28, -20, -r - 40, 16, -r - 24, 32);
    ctx.stroke();

    // Body
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Stripes for Taylor (clipped to body)
    if (this.striped) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = "#c8a46a";
      ctx.lineWidth = 5;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 10 - 4, -r);
        ctx.lineTo(i * 10 + 4,  r);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Ears
    ctx.fillStyle = baseColor;
    drawEar(ctx, -10, -r, -20, -r - 20,   0, -r - 20);
    drawEar(ctx,  10, -r,   0, -r - 20,  20, -r - 20);

    // Inner ear
    ctx.fillStyle = earInner;
    drawEar(ctx, -10, -r + 4, -16, -r - 12,   0, -r - 12);
    drawEar(ctx,  10, -r + 4,   0, -r - 12,  16, -r - 12);

    // Eyes
    ctx.fillStyle = this.striped ? "#3a2200" : "#ffffff";
    ctx.beginPath(); ctx.arc(10, -8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10,  8, 5, 0, Math.PI * 2); ctx.fill();

    // Pupils
    ctx.fillStyle = "#111";
    ctx.beginPath(); ctx.arc(11, -8, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11,  8, 2.5, 0, Math.PI * 2); ctx.fill();

    // Nose
    ctx.fillStyle = "#ff8888";
    ctx.beginPath();
    ctx.arc(r - 5, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawEar(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff >  Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(t, 1);
}
