// Ponto de entrada: liga o menu, a tela do jogo e a extensão.
import { GameScreen } from './gameScreen.js';
import { Menu } from './menu.js';
import { Records, Sport } from './themes.js';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void };
const vscode = acquireVsCodeApi();

let records: Records = { volei: 0, tenis: 0, padel: 0 };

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

// A extensão envia os recordes salvos.
window.addEventListener('message', (e) => {
  if (e.data?.type === 'records') {
    records = e.data.records;
    if (menu.visible) menu.render(records);
  }
});

menu.show(records);
vscode.postMessage({ type: 'ready' });
