import { Game } from '../../game/game.js';
import { RULES } from '../../game/rules.js';
import { Sport } from '../../game/sports.js';
import { pointerToCourtX } from '../../render/projection.js';
import { Renderer } from '../../render/renderer.js';
import { THEMES } from '../../render/themes.js';
import { $ } from '../dom.js';
import { GameLoop } from './gameLoop.js';
import { GameOverOverlay } from './gameOverOverlay.js';
import { Hud } from './hud.js';
import { Input } from './input.js';

export interface GameScreenEvents {
  /** The player asked to go back to the menu (button or Esc). */
  onExit(): void;
  /** The match ended with this score. */
  onGameOver(sport: Sport, score: number): void;
}

/** A match in progress. */
interface Session {
  sport: Sport;
  /** The sport's hi-score, updated when the match ends. */
  record: number;
  game: Game;
  input: Input;
  loop: GameLoop;
}

/** The match screen. Shortcuts: Esc (menu) and Space/Enter (play again after a game over). */
export class GameScreen {
  private readonly root = $('game');
  private readonly canvas = $<HTMLCanvasElement>('canvas');
  private readonly hud = new Hud();
  private readonly overlay = new GameOverOverlay(() => this.playAgain());
  private session: Session | null = null;

  constructor(private readonly events: GameScreenEvents) {
    $('back').addEventListener('click', () => events.onExit());
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  /** Starts a match. `record` is the sport's current hi-score. */
  start(sport: Sport, record: number): void {
    this.stop();
    this.root.hidden = false;
    this.overlay.hide();

    const rules = RULES[sport];
    const game = new Game(
      {
        onChange: (score, lives) => this.hud.update(score, lives, record),
        onOver: (score) => this.finish(score),
      },
      rules,
    );
    const input = new Input(this.canvas, pointerToCourtX);
    const renderer = new Renderer(this.canvas, THEMES[sport], rules);
    const loop = new GameLoop((seconds) => {
      game.update(seconds, input);
      renderer.render(game);
    });
    this.session = { sport, record, game, input, loop };
    loop.start();
  }

  /** Ends the match and hides the screen. */
  stop(): void {
    if (this.session) {
      this.session.loop.stop();
      this.session.input.dispose();
      this.session = null;
    }
    this.root.hidden = true;
  }

  private playAgain(): void {
    if (this.session) this.start(this.session.sport, this.session.record);
  }

  private onKey(e: KeyboardEvent): void {
    const session = this.session;
    if (!session) return;
    if (e.key === 'Escape') this.events.onExit();
    else if ((e.key === ' ' || e.key === 'Enter') && session.game.phase === 'over') this.playAgain();
  }

  private finish(score: number): void {
    const session = this.session!;
    const isNewRecord = score > session.record;
    session.record = Math.max(session.record, score); // "play again" already starts with the right hi-score
    this.events.onGameOver(session.sport, score);
    this.overlay.show(score, isNewRecord);
  }
}
