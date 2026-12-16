import { Game } from './game.js';
import { Input } from './input.js';
import { pointerToCourtX, Renderer } from './renderer.js';
import { Records, Sport, SPORTS, THEMES } from './themes.js';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void };
const vscode = acquireVsCodeApi();

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const menu = $('menu');
const gameView = $('game');
const canvas = $<HTMLCanvasElement>('canvas');
const overlay = $('overlay');

let records: Records = { volei: 0, tenis: 0, padel: 0 };
let session: { sport: Sport; game: Game; input: Input; frame: number } | null = null;

// ---------- Menu ----------

function renderMenu(): void {
  $('sports').innerHTML = SPORTS.map((sport) => {
    const t = THEMES[sport];
    return `<button class="sport" data-sport="${sport}" style="--court:${t.court};--lines:${t.lines}">
      <span class="emoji">${t.emoji}</span><strong>${t.label}</strong><small>Recorde: ${records[sport]}</small>
    </button>`;
  }).join('');
}

$('sports').addEventListener('click', (e) => {
  const button = (e.target as HTMLElement).closest<HTMLElement>('[data-sport]');
  if (button) startGame(button.dataset.sport as Sport);
});

function showMenu(): void {
  stopGame();
  gameView.hidden = true;
  menu.hidden = false;
  renderMenu();
}

// ---------- Jogo ----------

function startGame(sport: Sport): void {
  stopGame();
  menu.hidden = true;
  gameView.hidden = false;
  overlay.hidden = true;

  const game = new Game({
    onChange: (score, lives) => updateHud(sport, score, lives),
    onOver: (score) => finishGame(sport, score),
  });
  const input = new Input(canvas, pointerToCourtX);
  const renderer = new Renderer(canvas, THEMES[sport]);
  session = { sport, game, input, frame: 0 };

  let last = performance.now();
  const loop = (now: number) => {
    game.update((now - last) / 1000, input);
    renderer.render(game);
    last = now;
    if (session) session.frame = requestAnimationFrame(loop);
  };
  session.frame = requestAnimationFrame(loop);
}

function stopGame(): void {
  if (!session) return;
  cancelAnimationFrame(session.frame);
  session.input.dispose();
  session = null;
}

function updateHud(sport: Sport, score: number, lives: number): void {
  $('score').textContent = `Pontos: ${score}`;
  $('lives').textContent = '❤'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
  $('record').textContent = `Recorde: ${Math.max(records[sport], score)}`;
}

function finishGame(sport: Sport, score: number): void {
  const isRecord = score > records[sport];
  if (isRecord) records[sport] = score;
  vscode.postMessage({ type: 'gameOver', sport, score });

  overlay.hidden = false;
  overlay.innerHTML = `
    <h2>Fim de jogo!</h2>
    <p>Você fez <strong>${score}</strong> ponto${score === 1 ? '' : 's'}.</p>
    ${isRecord && score > 0 ? '<p class="record">🏆 Novo recorde!</p>' : ''}
    <button id="again">Jogar de novo (Espaço)</button>`;
  $('again').addEventListener('click', () => startGame(sport));
}

// ---------- Atalhos e mensagens ----------

window.addEventListener('keydown', (e) => {
  if (!session) return;
  if (e.key === 'Escape') showMenu();
  else if ((e.key === ' ' || e.key === 'Enter') && session.game.phase === 'over') startGame(session.sport);
});
$('back').addEventListener('click', showMenu);

window.addEventListener('message', (e) => {
  if (e.data?.type === 'records') {
    records = e.data.records;
    if (!menu.hidden) renderMenu();
  }
});

renderMenu();
vscode.postMessage({ type: 'ready' });
