import * as vscode from 'vscode';

export const SPORTS = ['volleyball', 'tennis', 'padel'] as const;
export type Sport = (typeof SPORTS)[number];
export type Records = Record<Sport, number>;

export function isSport(value: unknown): value is Sport {
  return SPORTS.includes(value as Sport);
}

/** Stores the personal high score of each sport (persists across VS Code sessions). */
export class RecordsStore {
  private static readonly KEY = 'arcadeSports.records';

  constructor(private readonly storage: vscode.Memento) {}

  all(): Records {
    return { volleyball: 0, tennis: 0, padel: 0, ...this.storage.get<Partial<Records>>(RecordsStore.KEY) };
  }

  /** Submits a score; it is only saved if it beats the current high score. */
  async submit(sport: Sport, score: number): Promise<void> {
    const records = this.all();
    if (score > records[sport]) {
      await this.storage.update(RecordsStore.KEY, { ...records, [sport]: score });
    }
  }
}
