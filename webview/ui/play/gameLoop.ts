/** Calls `onFrame` with the seconds since the previous frame, once per screen refresh. */
export class GameLoop {
  private frame = 0;

  constructor(private readonly onFrame: (seconds: number) => void) {}

  start(): void {
    let last = performance.now();
    const step = (now: number) => {
      this.onFrame((now - last) / 1000);
      last = now;
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
  }
}
