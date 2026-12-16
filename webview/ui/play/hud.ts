import { START_LIVES } from '../../game/match.js';
import { $, formatScore } from '../dom.js';

/** The score, lives and hi-score shown above the court. */
export class Hud {
  private readonly score = $('score');
  private readonly lives = $('lives');
  private readonly record = $('record');

  update(score: number, lives: number, record: number): void {
    const left = Math.max(0, lives);
    this.score.textContent = `Score ${formatScore(score)}`;
    this.lives.textContent = '❤'.repeat(left) + '♡'.repeat(Math.max(0, START_LIVES - left));
    this.record.textContent = `Hi-score ${formatScore(Math.max(record, score))}`;
  }
}
