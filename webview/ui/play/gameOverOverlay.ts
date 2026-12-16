import { $, cloneTemplate, field, formatScore } from '../dom.js';

/** The "Game Over" panel shown on top of the court. */
export class GameOverOverlay {
  private readonly root = $('overlay');

  constructor(private readonly onPlayAgain: () => void) {}

  show(score: number, isNewRecord: boolean): void {
    const content = cloneTemplate('tpl-gameover');
    field(content, 'score').textContent = formatScore(score);
    field(content, 'newRecord').hidden = !(isNewRecord && score > 0);
    field(content, 'again').addEventListener('click', this.onPlayAgain);
    this.root.replaceChildren(content);
    this.root.hidden = false;
  }

  hide(): void {
    this.root.hidden = true;
  }
}
