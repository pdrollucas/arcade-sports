import type { Sport } from '../game/sports.js';

// The sports only change the colors; the rules are the same (see game/rules.ts).
export interface Theme {
  label: string;
  surround: string; // area outside the court
  court: string;
  lines: string;
  net: string;
}

export const THEMES: Record<Sport, Theme> = {
  volleyball: {
    label: 'Volleyball',
    surround: '#c9a45c',
    court: '#f0d49a',
    lines: '#ffffff',
    net: '#d62828',
  },
  tennis: { label: 'Tennis', surround: '#17630f', court: '#2e9e1a', lines: '#2b6cff', net: '#ffffff' },
  padel: { label: 'Padel', surround: '#6bb8e0', court: '#9fdcf7', lines: '#0b3d91', net: '#ffffff' },
};
