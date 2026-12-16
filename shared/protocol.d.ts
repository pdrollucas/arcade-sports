// Types shared by the extension (src/) and the game (webview/). This file only exists for the
// compiler: it produces no code, so both sides stay independent at runtime.

export type Sport = 'volleyball' | 'tennis' | 'padel';

/** The personal high score of each sport. */
export type Records = Record<Sport, number>;

/** Messages the game (webview) sends to the extension. */
export type WebviewMessage = { type: 'ready' } | { type: 'gameOver'; sport: Sport; score: number };

/** Messages the extension sends to the game (webview). */
export type HostMessage = { type: 'records'; records: Records };
