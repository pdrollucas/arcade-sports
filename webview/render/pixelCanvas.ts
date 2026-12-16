/** Drawing primitives with a pixelated look (no anti-aliasing). */
export class PixelCanvas {
  private readonly ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    canvas.width = width;
    canvas.height = height;
    this.ctx = canvas.getContext('2d')!;
  }

  rect(color: string, x: number, y: number, w: number, h: number): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  /** A 2-pixel thick line, drawn pixel by pixel. */
  line(color: string, x1: number, y1: number, x2: number, y2: number): void {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      this.rect(color, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2, 2);
    }
  }

  /** Centered text with a dark shadow. */
  text(text: string, x: number, y: number, color: string): void {
    this.ctx.font = 'bold 18px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#000000';
    this.ctx.fillText(text, x + 1, y + 1);
    this.ctx.fillStyle = color;
    this.ctx.fillText(text, x, y);
  }
}
