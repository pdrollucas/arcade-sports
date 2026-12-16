import * as vscode from 'vscode';

export const SPORTS = ['volei', 'tenis', 'padel'] as const;
export type Sport = (typeof SPORTS)[number];
export type Records = Record<Sport, number>;

export function isSport(value: unknown): value is Sport {
  return SPORTS.includes(value as Sport);
}

/** Guarda o recorde pessoal de cada esporte (persiste entre sessões do VS Code). */
export class RecordsStore {
  private static readonly KEY = 'arcadeSports.records';

  constructor(private readonly storage: vscode.Memento) {}

  all(): Records {
    return { volei: 0, tenis: 0, padel: 0, ...this.storage.get<Partial<Records>>(RecordsStore.KEY) };
  }

  /** Registra uma pontuação; só grava se for maior que o recorde atual. */
  async submit(sport: Sport, score: number): Promise<void> {
    const records = this.all();
    if (score > records[sport]) {
      await this.storage.update(RecordsStore.KEY, { ...records, [sport]: score });
    }
  }
}
