import { BALL_RADIUS, CPU_Y, Game, PLAYER_Y } from './game.js';
import type { Theme } from './themes.js';

// Desenha em baixa resolução (320x240); o CSS amplia com pixels nítidos.
const WIDTH = 320;
const HEIGHT = 240;
const COURT_TOP = 14;
const COURT_BOTTOM = 222;
const BOTTOM_WIDTH = 280;
const TOP_SCALE = 0.72; // a quadra é mais estreita ao fundo (perspectiva)

const scaleAt = (y: number) => TOP_SCALE + (1 - TOP_SCALE) * y;
const screenX = (x: number, y: number) => WIDTH / 2 + (x - 0.5) * BOTTOM_WIDTH * scaleAt(y);
const screenY = (y: number) => COURT_TOP + y * (COURT_BOTTOM - COURT_TOP);

/** Converte uma posição horizontal na tela (0..1) para x na quadra, na linha do jogador. */
export function pointerToCourtX(normalized: number): number {
  return 0.5 + ((normalized - 0.5) * WIDTH) / (BOTTOM_WIDTH * scaleAt(PLAYER_Y));
}

interface Look {
  hair: string;
  shirt: string;
  skin: string;
}
const PLAYER_LOOK: Look = { hair: '#0b5f5a', shirt: '#f78fe0', skin: '#d9b27c' };
const CPU_LOOK: Look = { hair: '#f08a24', shirt: '#9a9a9a', skin: '#d9b27c' };

export class Renderer {
  private readonly ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement, private readonly theme: Theme) {
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    this.ctx = canvas.getContext('2d')!;
  }

  render(game: Game): void {
    this.drawCourt();
    this.drawPlayer(game.cpu.x, CPU_Y, CPU_LOOK, true);
    this.drawNet();
    this.drawPlayer(game.player.x, PLAYER_Y, PLAYER_LOOK, false);
    if (game.phase !== 'over') this.drawBall(game.ball.x, game.ball.y);
  }

  private rect(color: string, x: number, y: number, w: number, h: number): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  /** Linha com aparência pixelada (sem suavização). */
  private line(color: string, x1: number, y1: number, x2: number, y2: number): void {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      this.rect(color, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 2, 2);
    }
  }

  private courtLine(x1: number, y1: number, x2: number, y2: number): void {
    this.line(this.theme.lines, screenX(x1, y1), screenY(y1), screenX(x2, y2), screenY(y2));
  }

  private drawCourt(): void {
    const { surround, court } = this.theme;
    this.rect(surround, 0, 0, WIDTH, HEIGHT);
    for (let sy = COURT_TOP; sy <= COURT_BOTTOM; sy++) {
      const y = (sy - COURT_TOP) / (COURT_BOTTOM - COURT_TOP);
      const half = (BOTTOM_WIDTH * scaleAt(y)) / 2;
      this.rect(court, WIDTH / 2 - half, sy, half * 2, 1);
    }
    this.courtLine(0, 0, 1, 0); // fundo (CPU)
    this.courtLine(0, 1, 1, 1); // fundo (jogador)
    this.courtLine(0, 0, 0, 1); // laterais
    this.courtLine(1, 0, 1, 1);
    this.courtLine(0, 0.25, 1, 0.25); // linhas de saque
    this.courtLine(0, 0.75, 1, 0.75);
    this.courtLine(0.5, 0.25, 0.5, 0.75);
  }

  private drawNet(): void {
    const y = screenY(0.5);
    const left = screenX(-0.04, 0.5);
    const width = screenX(1.04, 0.5) - left;
    this.rect('#1b1b1b', left, y - 3, width, 8);
    for (let x = 0; x < width; x += 2) {
      for (let row = 0; row < 8; row += 2) this.rect(this.theme.net, left + x, y - 3 + row, 1, 1);
    }
    this.rect(this.theme.net, left, y - 4, width, 2); // fita superior
  }

  /** Jogador em pixel art. `facingDown` = jogador do topo (de frente); o da base aparece de costas. */
  private drawPlayer(courtX: number, courtY: number, look: Look, facingDown: boolean): void {
    const s = scaleAt(courtY);
    const cx = screenX(courtX, courtY);
    const fy = screenY(courtY) + 8 * s; // pés
    const r = (color: string, x: number, y: number, w: number, h: number) =>
      this.rect(color, cx + x * s, fy + y * s, w * s, h * s);

    r('#00000033', -6, -1, 12, 3); // sombra
    r(look.skin, -4, -5, 3, 5); // pernas
    r(look.skin, 1, -5, 3, 5);
    r(look.shirt, -5, -13, 10, 8); // camisa
    r(look.skin, 5, -14, 3, 2); // braço
    r(look.hair, -4, -20, 8, 7); // cabeça
    if (facingDown) r(look.skin, -3, -16, 6, 3); // rosto
    r('#111111', 7, -25, 7, 9); // raquete
    r('#cfd8dc', 8, -24, 5, 7);
  }

  private drawBall(x: number, y: number): void {
    const s = scaleAt(y);
    const d = Math.max(3, Math.round(BALL_RADIUS * 2 * BOTTOM_WIDTH * s));
    const sx = screenX(x, y);
    const sy = screenY(y);
    this.rect('#00000055', sx - d / 2, sy + 2, d, Math.max(1, d / 2)); // sombra
    this.rect('#ffee00', sx - d / 2, sy - d / 2 - 2, d, d);
  }
}
