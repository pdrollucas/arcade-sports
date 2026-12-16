import { $ } from '../dom.js';

/** The "Paused" panel shown on top of the court. */
export class PauseOverlay {
  private readonly root = $('pause');

  render(paused: boolean): void {
    this.root.hidden = !paused;
  }
}
