import { $, cloneTemplate, field, formatScore } from './dom.js';
import { Game } from '../game/game.js';
import { Input } from './input.js';
import { pointerToCourtX } from '../render/projection.js';
import { Renderer } from '../render/renderer.js';
import { RULES } from '../game/rules.js';
import { Sport } from '../game/sports.js';
import { THEMES } from '../render/themes.js';

export interface GameScreenEvents {
  /** The player asked to go back to the menu (button or Esc). */
  onExit(): void;
  /** The match ended with this score. */
  onGameOver(sport: Sport, score: number): void;
}

interface Session {
  sport: Sport;
  record: number;
  game: Game;
  input: Input;
  frame: number;
}

/** Match screen: HUD, game loop and the "Game Over" overlay. Shortcuts: Esc (menu) and Space/Enter (play again). */
export class GameScreen {
  private readonly root = $('game');
  private readonly canvas = $<HTMLCanvasElement>('canvas');
  private readonly overlay = $('overlay');
  private session: Session | null = null;

  constructor(private readonly events: GameScreenEvents) {
    $('back').addEventListener('click', () => events.onExit());
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  /** Starts a match. `record` is the sport's current hi-score. */
  start(sport: Sport, record: number): void {
    this.stop();
    this.root.hidden = false;
    this.overlay.hidden = true;

    const rules = RULES[sport];
    const game = new Game(
      {
        onChange: (score, lives) => this.updateHud(score, lives, record),
        onOver: (score) => this.finish(score),
      },
      rules,
    );
    const input = new Input(this.canvas, pointerToCourtX);
    const renderer = new Renderer(this.canvas, THEMES[sport], rules);
    const session: Session = { sport, record, game, input, frame: 0 };
    this.session = session;

    let last = performance.now();
    const loop = (now: number) => {
      game.update((now - last) / 1000, input);
      renderer.render(game);
      last = now;
      session.frame = requestAnimationFrame(loop);
    };
    session.frame = requestAnimationFrame(loop);
  }

  /** Ends the match and hides the screen. */
  stop(): void {
    if (this.session) {
      cancelAnimationFrame(this.session.frame);
      this.session.input.dispose();
      this.session = null;
    }
    this.root.hidden = true;
  }

  private onKey(e: KeyboardEvent): void {
    const s = this.session;
    if (!s) return;
    if (e.key === 'Escape') this.events.onExit();
    else if ((e.key === ' ' || e.key === 'Enter') && s.game.phase === 'over') this.start(s.sport, s.record);
  }

  private updateHud(score: number, lives: number, record: number): void {
    $('score').textContent = `Score ${formatScore(score)}`;
    $('lives').textContent = '❤'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
    $('record').textContent = `Hi-score ${formatScore(Math.max(record, score))}`;
  }

  private finish(score: number): void {
    const s = this.session!;
    const isRecord = score > s.record;
    s.record = Math.max(s.record, score); // "play again" already starts with the right hi-score
    this.events.onGameOver(s.sport, score);

    const content = cloneTemplate('tpl-gameover');
    field(content, 'score').textContent = formatScore(score);
    field(content, 'newRecord').hidden = !(isRecord && score > 0);
    field(content, 'again').addEventListener('click', () => this.start(s.sport, s.record));
    this.overlay.replaceChildren(content);
    this.overlay.hidden = false;
  }
}
