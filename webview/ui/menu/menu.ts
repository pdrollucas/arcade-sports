import { $, cloneTemplate, field, formatScore } from '../dom.js';
import { Records, Sport, SPORTS } from '../../game/sports.js';
import { THEMES } from '../../render/themes.js';

/** Sport selection screen. Shortcuts: keys 1, 2 and 3. */
export class Menu {
  private readonly root = $('menu');
  private readonly list = $('sports');

  constructor(onSelect: (sport: Sport) => void) {
    this.list.addEventListener('click', (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-sport]');
      if (card) onSelect(card.dataset.sport as Sport);
    });
    window.addEventListener('keydown', (e) => {
      const sport = SPORTS[Number(e.key) - 1];
      if (this.visible && sport) onSelect(sport);
    });
  }

  get visible(): boolean {
    return !this.root.hidden;
  }

  show(records: Records): void {
    this.render(records);
    this.root.hidden = false;
  }

  hide(): void {
    this.root.hidden = true;
  }

  render(records: Records): void {
    this.list.replaceChildren(...SPORTS.map((sport, i) => this.createCard(sport, i, records[sport])));
  }

  private createCard(sport: Sport, index: number, record: number): HTMLElement {
    const card = cloneTemplate('tpl-sport').firstElementChild as HTMLElement;
    const theme = THEMES[sport];

    card.dataset.sport = sport;
    field(card, 'key').textContent = String(index + 1);
    field(card, 'label').textContent = theme.label;
    field(card, 'record').textContent = formatScore(record);
    // style.setProperty is allowed by the CSP; an inline style="" attribute is not.
    card.style.setProperty('--court', theme.court);
    card.style.setProperty('--lines', theme.lines);
    card.style.setProperty('--net', theme.net);
    return card;
  }
}
