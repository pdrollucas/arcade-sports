// The sports of the game. (The ids must match the ones in src/RecordsStore.ts.)
export type Sport = 'volleyball' | 'tennis' | 'padel';
export type Records = Record<Sport, number>;

export const SPORTS: Sport[] = ['volleyball', 'tennis', 'padel'];
