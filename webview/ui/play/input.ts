import type { Controls } from '../../game/player.js';

/** Keyboard (arrows / A D) and mouse. Once a key is used, the mouse is ignored until it moves again. */
export class Input implements Controls {
  left = false;
  right = false;
  pointerX: number | null = null;

  /** `toCourtX` converts the mouse position on screen (0..1) to a court coordinate. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly toCourtX: (n: number) => number,
  ) {
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
    canvas.addEventListener('pointermove', this.onPointer);
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
    this.canvas.removeEventListener('pointermove', this.onPointer);
  }

  private onKey = (e: KeyboardEvent): void => {
    const down = e.type === 'keydown';
    const key = e.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') this.left = down;
    else if (key === 'arrowright' || key === 'd') this.right = down;
    else return;
    if (down) this.pointerX = null;
    e.preventDefault();
  };

  private onPointer = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerX = this.toCourtX((e.clientX - rect.left) / rect.width);
  };
}
