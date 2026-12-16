// Os esportes só mudam as cores; as regras são as mesmas.
// (Os ids precisam ser iguais aos de src/RecordsStore.ts.)
export type Sport = 'volei' | 'tenis' | 'padel';
export type Records = Record<Sport, number>;

export interface Theme {
  label: string;
  emoji: string;
  surround: string; // fora da quadra
  court: string;
  lines: string;
  net: string;
}

export const SPORTS: Sport[] = ['volei', 'tenis', 'padel'];

export const THEMES: Record<Sport, Theme> = {
  volei: { label: 'Vôlei', emoji: '🏐', surround: '#c9a45c', court: '#f0d49a', lines: '#ffffff', net: '#d62828' },
  tenis: { label: 'Tênis', emoji: '🎾', surround: '#17630f', court: '#2e9e1a', lines: '#2b6cff', net: '#ffffff' },
  padel: { label: 'Padel', emoji: '🏓', surround: '#6bb8e0', court: '#9fdcf7', lines: '#0b3d91', net: '#ffffff' },
};
