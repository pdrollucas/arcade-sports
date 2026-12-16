/** A source of random numbers in [0, 1). Injected into the game so tests can make it predictable. */
export type Random = () => number;

/** A random number in [-1, 1). */
export const randomSigned = (random: Random): number => random() * 2 - 1;
