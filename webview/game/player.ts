import { Racket } from './racket.js';

export interface Controls {
  left: boolean;
  right: boolean;
  /** Mouse position on the court (0..1), or null while the keyboard is in use. */
  pointerX: number | null;
}

const KEY_SPEED = 1.2;
const POINTER_SPEED = 3;

/** Moves the player's racket from the keyboard or the mouse. */
export function steer(racket: Racket, controls: Controls, dt: number): void {
  if (controls.pointerX !== null) {
    racket.moveToward(controls.pointerX, POINTER_SPEED * dt);
  } else {
    racket.shiftBy(((controls.right ? 1 : 0) - (controls.left ? 1 : 0)) * KEY_SPEED * dt);
  }
}
