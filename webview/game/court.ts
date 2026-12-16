// Court geometry shared by the game logic and the renderer.
// x and y go from 0 to 1. y = 0 is the CPU side (top), y = 1 is the player side (bottom);
// the net sits at y = 0.5. The ball also has a height `z` (see ball.ts).

export type Side = 'player' | 'cpu';

export const PLAYER_Y = 0.92; // where the player's racket line is
export const CPU_Y = 0.08;
export const NET_Y = 0.5;
export const BALL_RADIUS = 0.02;
export const WALL_X = 0.03; // padel walls sit just outside the lines
export const WALL_Y = 0.06;

export const other = (side: Side): Side => (side === 'player' ? 'cpu' : 'player');
export const lineOf = (side: Side): number => (side === 'player' ? PLAYER_Y : CPU_Y);
export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export const isInCourt = (x: number, y: number): boolean => x >= 0 && x <= 1 && y >= 0 && y <= 1;
