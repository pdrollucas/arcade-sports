// Entry point: wires the menu, the game screen and the extension together.
import { GameScreen } from './ui/play/gameScreen.js';
import { Menu } from './ui/menu/menu.js';
import { emptyRecords, Records, Sport } from './game/sports.js';
import type { HostMessage, WebviewMessage } from '../shared/protocol.js';

declare function acquireVsCodeApi(): { postMessage(message: WebviewMessage): void };
const vscode = acquireVsCodeApi();

let records: Records = emptyRecords();

const menu = new Menu(play);
const gameScreen = new GameScreen({
  onExit: showMenu,
  onGameOver: (sport, score) => {
    records[sport] = Math.max(records[sport], score);
    vscode.postMessage({ type: 'gameOver', sport, score });
  },
});

function play(sport: Sport): void {
  menu.hide();
  gameScreen.start(sport, records[sport]);
}

function showMenu(): void {
  gameScreen.stop();
  menu.show(records);
}

// The extension sends the saved records.
window.addEventListener('message', (e: MessageEvent<HostMessage>) => {
  if (e.data?.type === 'records') {
    records = e.data.records;
    if (menu.visible) menu.render(records);
  }
});

menu.show(records);
vscode.postMessage({ type: 'ready' });
