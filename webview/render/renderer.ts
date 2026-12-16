import { CPU_Y, PLAYER_Y } from '../game/court.js';
import type { GameView } from '../game/game.js';
import type { Rules } from '../game/rules.js';
import { pointMessage } from './messages.js';
import { PixelCanvas } from './pixelCanvas.js';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from './projection.js';
import { drawCourt, drawNet, drawWalls } from './scenery.js';
import { CPU_LOOK, drawBall, drawPlayer, PLAYER_LOOK } from './sprites.js';
import type { Theme } from './themes.js';

const GOOD_COLOR = '#ffe14d';
const BAD_COLOR = '#ff6b6b';

/** Draws one frame of the game, back to front. */
export class Renderer {
  private readonly canvas: PixelCanvas;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly theme: Theme,
    private readonly rules: Rules,
  ) {
    this.canvas = new PixelCanvas(canvas, SCREEN_WIDTH, SCREEN_HEIGHT);
  }

  render(game: GameView): void {
    const { canvas, theme } = this;
    drawCourt(canvas, theme);
    if (this.rules.walls) drawWalls(canvas);
    drawPlayer(canvas, game.cpuX, CPU_Y, CPU_LOOK, true);
    drawNet(canvas, theme);
    drawPlayer(canvas, game.playerX, PLAYER_Y, PLAYER_LOOK, false);
    if (game.phase !== 'over') drawBall(canvas, game.ball.x, game.ball.y, game.ball.z);
    if (game.phase === 'serving' && game.lastPoint) {
      const { text, good } = pointMessage(game.lastPoint, game.score);
      canvas.text(text, SCREEN_WIDTH / 2, 180, good ? GOOD_COLOR : BAD_COLOR);
    }
  }
}
