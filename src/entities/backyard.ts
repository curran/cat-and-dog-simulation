export interface BuildingRect { x: number; y: number; w: number; h: number; }

export class Backyard {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  // Computed once in constructor, shared with simulation for collision
  readonly buildings: BuildingRect[];

  constructor(x: number, y: number, width: number, height: number) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;

    // Shed: top-left, inset from fence
    const shed: BuildingRect = { x: x + 70, y: y + 70, w: 240, h: 195 };
    // House: bottom-right, inset from fence
    const house: BuildingRect = {
      x: x + width  - 70 - 360,
      y: y + height - 70 - 270,
      w: 360,
      h: 270,
    };
    this.buildings = [shed, house];
  }

  draw(ctx: CanvasRenderingContext2D): void {
    // Grass
    ctx.fillStyle = "#3a7020";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Subtle grass texture
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let i = 0; i < this.height; i += 20) {
      ctx.fillRect(this.x, this.y + i, this.width, 10);
    }

    const [shed, house] = this.buildings;
    this.drawShed(ctx, shed.x, shed.y, shed.w, shed.h);
    this.drawHouse(ctx, house.x, house.y, house.w, house.h);

    // Fence posts
    const postW = 10;
    const postH = 30;
    const gap = 24;
    ctx.fillStyle = "#c8a96e";

    const postCountH = Math.floor(this.width / (postW + gap));
    for (let i = 0; i <= postCountH; i++) {
      const px = this.x + i * (postW + gap);
      ctx.fillRect(px, this.y, postW, postH);
      ctx.fillRect(px, this.y + this.height - postH, postW, postH);
    }

    const postCountV = Math.floor(this.height / (postW + gap));
    for (let i = 0; i <= postCountV; i++) {
      const py = this.y + i * (postW + gap);
      ctx.fillRect(this.x, py, postH, postW);
      ctx.fillRect(this.x + this.width - postH, py, postH, postW);
    }

    // Fence rails
    ctx.strokeStyle = "#b8945a";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(this.x, this.y + postH / 2);
    ctx.lineTo(this.x + this.width, this.y + postH / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.x, this.y + this.height - postH / 2);
    ctx.lineTo(this.x + this.width, this.y + this.height - postH / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.x + postH / 2, this.y);
    ctx.lineTo(this.x + postH / 2, this.y + this.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.x + this.width - postH / 2, this.y);
    ctx.lineTo(this.x + this.width - postH / 2, this.y + this.height);
    ctx.stroke();
  }

  private drawShed(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = "#3a7a28";
    ctx.fillRect(x, y + h * 0.3, w, h * 0.7);

    ctx.fillStyle = "#2a5a1a";
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h * 0.32);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w + 6, y + h * 0.32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#5a3a1a";
    const dw = w * 0.18, dh = h * 0.38;
    ctx.fillRect(x + w / 2 - dw / 2, y + h - dh, dw, dh);

    ctx.fillStyle = "#c8a820";
    ctx.beginPath();
    ctx.arc(x + w / 2 + dw / 2 - 8, y + h - dh / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#aaddff";
    ctx.fillRect(x + 16, y + h * 0.38, w * 0.22, h * 0.2);
    ctx.strokeStyle = "#5a3a1a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 16, y + h * 0.38, w * 0.22, h * 0.2);
    // Window cross
    ctx.beginPath();
    ctx.moveTo(x + 16 + w * 0.11, y + h * 0.38);
    ctx.lineTo(x + 16 + w * 0.11, y + h * 0.58);
    ctx.moveTo(x + 16, y + h * 0.48);
    ctx.lineTo(x + 16 + w * 0.22, y + h * 0.48);
    ctx.stroke();
  }

  private drawHouse(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.fillStyle = "#3a7a28";
    ctx.fillRect(x, y + h * 0.28, w, h * 0.72);

    ctx.fillStyle = "#2a5a1a";
    ctx.beginPath();
    ctx.moveTo(x - 8, y + h * 0.30);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w + 8, y + h * 0.30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#8B4513";
    ctx.fillRect(x + w * 0.65, y - h * 0.08, w * 0.08, h * 0.22);

    ctx.fillStyle = "#5a3a1a";
    const dw = w * 0.16, dh = h * 0.34;
    ctx.fillRect(x + w / 2 - dw / 2, y + h - dh, dw, dh);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - dh, dw / 2, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#c8a820";
    ctx.beginPath();
    ctx.arc(x + w / 2 + dw / 2 - 8, y + h - dh / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Left window
    ctx.fillStyle = "#aaddff";
    ctx.fillRect(x + 16, y + h * 0.36, w * 0.18, h * 0.18);
    ctx.strokeStyle = "#5a3a1a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 16, y + h * 0.36, w * 0.18, h * 0.18);
    ctx.beginPath();
    ctx.moveTo(x + 16 + w * 0.09, y + h * 0.36);
    ctx.lineTo(x + 16 + w * 0.09, y + h * 0.54);
    ctx.moveTo(x + 16, y + h * 0.45);
    ctx.lineTo(x + 16 + w * 0.18, y + h * 0.45);
    ctx.stroke();

    // Right window
    ctx.fillStyle = "#aaddff";
    ctx.fillRect(x + w - 16 - w * 0.18, y + h * 0.36, w * 0.18, h * 0.18);
    ctx.strokeStyle = "#5a3a1a";
    ctx.strokeRect(x + w - 16 - w * 0.18, y + h * 0.36, w * 0.18, h * 0.18);
    ctx.beginPath();
    ctx.moveTo(x + w - 16 - w * 0.09, y + h * 0.36);
    ctx.lineTo(x + w - 16 - w * 0.09, y + h * 0.54);
    ctx.moveTo(x + w - 16 - w * 0.18, y + h * 0.45);
    ctx.lineTo(x + w - 16, y + h * 0.45);
    ctx.stroke();
  }

  /** Inner play area — just inside the fence, accounting for animal radius. */
  get inner() {
    // Keep animals well away from fence and centred in the yard.
    // Large margin accounts for sprite overhang (tails, ears) beyond body radius.
    const margin = 160;
    return {
      left:   this.x + margin,
      top:    this.y + margin,
      right:  this.x + this.width  - margin,
      bottom: this.y + this.height - margin,
    };
  }
}
