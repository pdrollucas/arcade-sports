import { BALL_RADIUS } from '../game/court.js';
import type { PixelCanvas } from './pixelCanvas.js';
import { BOTTOM_WIDTH, liftAt, scaleAt, screenX, screenY } from './projection.js';

export interface Look {
  hair: string;
  shirt: string;
  skin: string;
}

export const PLAYER_LOOK: Look = { hair: '#0b5f5a', shirt: '#f78fe0', skin: '#d9b27c' };
export const CPU_LOOK: Look = { hair: '#f08a24', shirt: '#9a9a9a', skin: '#d9b27c' };

/** Pixel-art player. `facingDown` = the top player (front view); the bottom one is seen from behind. */
export function drawPlayer(
  canvas: PixelCanvas,
  courtX: number,
  courtY: number,
  look: Look,
  facingDown: boolean,
): void {
  const s = scaleAt(courtY);
  const cx = screenX(courtX, courtY);
  const fy = screenY(courtY) + 8 * s; // feet
  const r = (color: string, x: number, y: number, w: number, h: number) =>
    canvas.rect(color, cx + x * s, fy + y * s, w * s, h * s);

  r('#00000033', -6, -1, 12, 3); // shadow
  r(look.skin, -4, -5, 3, 5); // legs
  r(look.skin, 1, -5, 3, 5);
  r(look.shirt, -5, -13, 10, 8); // shirt
  r(look.skin, 5, -14, 3, 2); // arm
  r(look.hair, -4, -20, 8, 7); // head
  if (facingDown) r(look.skin, -3, -16, 6, 3); // face
  r('#111111', 7, -25, 7, 9); // racket
  r('#cfd8dc', 8, -24, 5, 7);
}

/** The ball is lifted by its height `z`; the shadow stays on the floor. */
export function drawBall(canvas: PixelCanvas, x: number, y: number, z: number): void {
  const d = Math.max(3, Math.round(BALL_RADIUS * 2 * BOTTOM_WIDTH * scaleAt(y)));
  const sx = screenX(x, y);
  const sy = screenY(y);
  canvas.rect('#00000055', sx - d / 2, sy + 2, d, Math.max(1, d / 2)); // shadow
  canvas.rect('#ffee00', sx - d / 2, sy - d / 2 - 2 - liftAt(z, y), d, d);
}
