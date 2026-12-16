import { $, cloneTemplate, field, formatScore } from './dom.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { pointerToCourtX, Renderer } from './renderer.js';
import { Sport, THEMES } from './themes.js';

export interface GameScreenEvents {
  /** O jogador pediu para voltar ao menu (botão ou Esc). */
  onExit(): void;
  /** A partida terminou com essa pontuação. */
  onGameOver(sport: Sport, score: number): void;
}

interface Session {
  sport: Sport;
  record: number;
  game: Game;
  input: Input;
  frame: number;
}

/** Tela da partida: HUD, loop do jogo e o "Game Over". Atalhos: Esc (menu) e Espaço/Enter (de novo). */
export class GameScreen {
  private readonly root = $('game');
  private readonly canvas = $<HTMLCanvasElement>('canvas');
  private readonly overlay = $('overlay');
  private session: Session | null = null;

  constructor(private readonly events: GameScreenEvents) {
    $('back').addEventListener('click', () => events.onExit());
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  /** Começa uma partida. `record` é o recorde atual do esporte. */
  start(sport: Sport, record: number): void {
    this.stop();
    this.root.hidden = false;
    this.overlay.hidden = true;

    const game = new Game({
      onChange: (score, lives) => this.updateHud(score, lives, record),
      onOver: (score) => this.finish(score),
    });
    const input = new Input(this.canvas, pointerToCourtX);
    const renderer = new Renderer(this.canvas, THEMES[sport]);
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

  /** Encerra a partida e esconde a tela. */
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
    $('score').textContent = `Pontos ${formatScore(score)}`;
    $('lives').textContent = '❤'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
    $('record').textContent = `Recorde ${formatScore(Math.max(record, score))}`;
  }

  private finish(score: number): void {
    const s = this.session!;
    const isRecord = score > s.record;
    s.record = Math.max(s.record, score); // "jogar de novo" já começa com o recorde certo
    this.events.onGameOver(s.sport, score);

    const content = cloneTemplate('tpl-gameover');
    field(content, 'score').textContent = formatScore(score);
    field(content, 'newRecord').hidden = !(isRecord && score > 0);
    field(content, 'again').addEventListener('click', () => this.start(s.sport, s.record));
    this.overlay.replaceChildren(content);
    this.overlay.hidden = false;
  }
}
