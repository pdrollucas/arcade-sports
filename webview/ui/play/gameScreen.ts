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
import { PauseOverlay } from './pauseOverlay.js';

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

/**
 * The match screen. Pause: click, Space, or the mouse leaving the court; click or Space continue.
 * Other shortcuts: Esc (menu) and Space/Enter (play again after a game over).
 */
export class GameScreen {
  private readonly root = $('game');
  private readonly canvas = $<HTMLCanvasElement>('canvas');
  private readonly hud = new Hud();
  private readonly overlay = new GameOverOverlay(() => this.playAgain());
  private readonly pauseOverlay = new PauseOverlay();
  private session: Session | null = null;

  constructor(private readonly events: GameScreenEvents) {
    $('back').addEventListener('click', () => events.onExit());
    window.addEventListener('keydown', (e) => this.onKey(e));

    const stage = $('stage');
    stage.addEventListener('pointerdown', (e) => {
      if (e.button === 0) this.togglePause();
    });
    stage.addEventListener('mouseleave', () => this.pause());
  }

  /** Starts a match. `record` is the sport's current hi-score. */
  start(sport: Sport, record: number): void {
    this.stop();
    this.root.hidden = false;
    this.overlay.hide();
    this.pauseOverlay.render(false);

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
    this.pauseOverlay.render(false);
    this.root.hidden = true;
  }

  private playAgain(): void {
    if (this.session) this.start(this.session.sport, this.session.record);
  }

  private pause(): void {
    const game = this.session?.game;
    if (!game) return;
    game.pause();
    this.pauseOverlay.render(game.paused);
  }

  private togglePause(): void {
    const game = this.session?.game;
    if (!game) return;
    game.togglePause();
    this.pauseOverlay.render(game.paused);
  }

  private onKey(e: KeyboardEvent): void {
    const game = this.session?.game;
    if (!game) return;
    if (e.key === 'Escape') {
      this.events.onExit();
    } else if (e.key === ' ') {
      e.preventDefault(); // do not scroll the page
      if (e.repeat) return; // holding the key must not flicker the pause
      if (game.phase === 'over') this.playAgain();
      else this.togglePause();
    } else if (e.key === 'Enter' && game.phase === 'over') {
      this.playAgain();
    }
  }

  private finish(score: number): void {
    const session = this.session!;
    const isNewRecord = score > session.record;
    session.record = Math.max(session.record, score); // "play again" already starts with the right hi-score
    this.events.onGameOver(session.sport, score);
    this.overlay.show(score, isNewRecord);
  }
}
