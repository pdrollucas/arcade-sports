import type { Records, Sport } from '../shared/protocol.js';
import { emptyRecords } from './sports';

/** Where the records are kept. vscode.Memento (globalState) fits this, and so does a plain object in tests. */
export interface KeyValueStorage {
  get<T>(key: string): T | undefined;
  update(key: string, value: unknown): PromiseLike<void>;
}

/** Stores the personal high score of each sport (persists across VS Code sessions). */
export class RecordsStore {
  private static readonly KEY = 'arcadeSports.records';

  constructor(private readonly storage: KeyValueStorage) {}

  all(): Records {
    return { ...emptyRecords(), ...this.storage.get<Partial<Records>>(RecordsStore.KEY) };
  }

  /** Submits a score; it is only saved if it beats the current high score. */
  async submit(sport: Sport, score: number): Promise<void> {
    const records = this.all();
    if (score > records[sport]) {
      await this.storage.update(RecordsStore.KEY, { ...records, [sport]: score });
    }
  }
}
