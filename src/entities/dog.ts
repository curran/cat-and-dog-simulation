const DOG_SPEED = 220;
const TURN_RATE = 3;

export class Dog {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  active = false;
  angle = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  activate(): void {
    this.active = true;
    this.angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(this.angle) * DOG_SPEED;
    this.vy = Math.sin(this.angle) * DOG_SPEED;
  }

  update(
    dt: number,
    bounds: { left: number; top: number; right: number; bottom: number },
    target: { x: number; y: number }
  ): void {
    if (!this.active) return;

    const dx = target.x - this.x;
    const dy = target.y - this.y;
    this.angle = lerpAngle(this.angle, Math.atan2(dy, dx), TURN_RATE * dt);
    this.vx = Math.cos(this.angle) * DOG_SPEED;
    this.vy = Math.sin(this.angle) * DOG_SPEED;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.x < bounds.left)   { this.x = bounds.left;   this.vx =  Math.abs(this.vx); this.angle = Math.atan2(this.vy, this.vx); }
    if (this.x > bounds.right)  { this.x = bounds.right;  this.vx = -Math.abs(this.vx); this.angle = Math.atan2(this.vy, this.vx); }
    if (this.y < bounds.top)    { this.y = bounds.top;     this.vy =  Math.abs(this.vy); this.angle = Math.atan2(this.vy, this.vx); }
    if (this.y > bounds.bottom) { this.y = bounds.bottom;  this.vy = -Math.abs(this.vy); this.angle = Math.atan2(this.vy, this.vx); }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const r = 36;
    const gold    = "#c8860a";
    const darkGold = "#a06308";
    const lightGold = "#e8b040";

    // Fluffy tail — thick upswept bezier
    ctx.strokeStyle = lightGold;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r + 4, 0);
    ctx.bezierCurveTo(-r - 18, -12, -r - 38, -28, -r - 22, -46);
    ctx.stroke();
    // Lighter highlight on tail
    ctx.strokeStyle = "#f0cc70";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-r + 4, -2);
    ctx.bezierCurveTo(-r - 16, -14, -r - 34, -30, -r - 19, -47);
    ctx.stroke();
    ctx.lineCap = "butt";

    // Body
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Body sheen (lighter top highlight)
    ctx.fillStyle = lightGold;
    ctx.beginPath();
    ctx.arc(-4, -8, r * 0.55, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Floppy ears — longer, darker gold
    ctx.fillStyle = darkGold;
    ctx.beginPath(); ctx.ellipse(-9, -r + 10, 14, 28, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse( 9, -r + 10, 14, 28,  0.3, 0, Math.PI * 2); ctx.fill();

    // Light muzzle area
    ctx.fillStyle = "#f0d080";
    ctx.beginPath();
    ctx.ellipse(r - 4, 0, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#3a1a00";
    ctx.beginPath(); ctx.arc(r - 12, -10, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r - 12,  10, 6, 0, Math.PI * 2); ctx.fill();
    // Eye shine
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath(); ctx.arc(r - 10, -12, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r - 10,   8, 2, 0, Math.PI * 2); ctx.fill();

    // Nose
    ctx.fillStyle = "#5a2a00";
    ctx.beginPath(); ctx.arc(r + 8, 0, 7, 0, Math.PI * 2); ctx.fill();

    // Tongue
    ctx.fillStyle = "#ff6666";
    ctx.beginPath(); ctx.ellipse(r + 14, 8, 6, 10, 0.2, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff >  Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * Math.min(t, 1);
}
