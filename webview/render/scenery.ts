import { WALL_X, WALL_Y } from '../game/court.js';
import type { PixelCanvas } from './pixelCanvas.js';
import {
  BOTTOM_WIDTH,
  COURT_BOTTOM,
  COURT_TOP,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  scaleAt,
  screenX,
  screenY,
} from './projection.js';
import type { Theme } from './themes.js';

/** A line between two court positions. */
function courtLine(canvas: PixelCanvas, color: string, x1: number, y1: number, x2: number, y2: number): void {
  canvas.line(color, screenX(x1, y1), screenY(y1), screenX(x2, y2), screenY(y2));
}

/** The floor: the area around the court, the court itself and its lines. */
export function drawCourt(canvas: PixelCanvas, theme: Theme): void {
  canvas.rect(theme.surround, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  for (let sy = COURT_TOP; sy <= COURT_BOTTOM; sy++) {
    const y = (sy - COURT_TOP) / (COURT_BOTTOM - COURT_TOP);
    const half = (BOTTOM_WIDTH * scaleAt(y)) / 2;
    canvas.rect(theme.court, SCREEN_WIDTH / 2 - half, sy, half * 2, 1);
  }
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    courtLine(canvas, theme.lines, x1, y1, x2, y2);
  line(0, 0, 1, 0); // baseline (CPU)
  line(0, 1, 1, 1); // baseline (player)
  line(0, 0, 0, 1); // sidelines
  line(1, 0, 1, 1);
  line(0, 0.25, 1, 0.25); // service lines
  line(0, 0.75, 1, 0.75);
  line(0.5, 0.25, 0.5, 0.75);
}

export function drawNet(canvas: PixelCanvas, theme: Theme): void {
  const y = screenY(0.5);
  const left = screenX(-0.04, 0.5);
  const width = screenX(1.04, 0.5) - left;
  canvas.rect('#1b1b1b', left, y - 3, width, 8);
  for (let x = 0; x < width; x += 2) {
    for (let row = 0; row < 8; row += 2) canvas.rect(theme.net, left + x, y - 3 + row, 1, 1);
  }
  canvas.rect(theme.net, left, y - 4, width, 2); // top tape
}

/** Padel walls: a glass-like frame just outside the court lines. */
export function drawWalls(canvas: PixelCanvas): void {
  const glass = 'rgba(255, 255, 255, 0.6)';
  const wall = (x1: number, y1: number, x2: number, y2: number) => courtLine(canvas, glass, x1, y1, x2, y2);
  wall(-WALL_X, -WALL_Y, -WALL_X, 1 + WALL_Y);
  wall(1 + WALL_X, -WALL_Y, 1 + WALL_X, 1 + WALL_Y);
  wall(-WALL_X, -WALL_Y, 1 + WALL_X, -WALL_Y);
  wall(-WALL_X, 1 + WALL_Y, 1 + WALL_X, 1 + WALL_Y);
}
