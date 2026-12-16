import { PLAYER_Y } from '../game/court.js';

// The game is drawn at low resolution; CSS scales it up with crisp pixels.
export const SCREEN_WIDTH = 320;
export const SCREEN_HEIGHT = 240;
export const COURT_TOP = 14;
export const COURT_BOTTOM = 222;
export const BOTTOM_WIDTH = 280;
const TOP_SCALE = 0.72; // the court is narrower at the back (perspective)
const HEIGHT_SCALE = 110; // screen pixels per unit of ball height

/** How big things look at court depth `y`: 1 at the player's baseline, smaller toward the CPU. */
export const scaleAt = (y: number): number => TOP_SCALE + (1 - TOP_SCALE) * y;

/** Court position -> screen position. */
export const screenX = (x: number, y: number): number =>
  SCREEN_WIDTH / 2 + (x - 0.5) * BOTTOM_WIDTH * scaleAt(y);
export const screenY = (y: number): number => COURT_TOP + y * (COURT_BOTTOM - COURT_TOP);

/** How many screen pixels a height `z` lifts something at court depth `y`. */
export const liftAt = (z: number, y: number): number => z * HEIGHT_SCALE * scaleAt(y);

/** Converts a horizontal screen position (0..1) to a court x on the player's line. */
export function pointerToCourtX(normalized: number): number {
  return 0.5 + ((normalized - 0.5) * SCREEN_WIDTH) / (BOTTOM_WIDTH * scaleAt(PLAYER_Y));
}
