import * as vscode from 'vscode';
import { isSport, RecordsStore } from './RecordsStore';

/** Mensagens que o webview envia para a extensão. */
type WebviewMessage = { type: 'ready' } | { type: 'gameOver'; sport: unknown; score: unknown };

/** Painel (webview) que hospeda os jogos. Só existe um por vez. */
export class GamePanel {
  private static current: GamePanel | undefined;

  static show(extensionUri: vscode.Uri, records: RecordsStore): void {
    if (GamePanel.current) {
      GamePanel.current.panel.reveal(vscode.ViewColumn.Beside);
      return;
    }
    const panel = vscode.window.createWebviewPanel(
      'arcadeSports',
      'Arcade Sports',
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false },
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(extensionUri, 'out', 'webview'),
          vscode.Uri.joinPath(extensionUri, 'media'),
        ],
      },
    );
    GamePanel.current = new GamePanel(panel, extensionUri, records);
  }

  private constructor(
    private readonly panel: vscode.WebviewPanel,
    private readonly extensionUri: vscode.Uri,
    private readonly records: RecordsStore,
  ) {
    panel.webview.html = this.renderHtml();
    panel.webview.onDidReceiveMessage((m: WebviewMessage) => this.onMessage(m));
    panel.onDidDispose(() => (GamePanel.current = undefined));
  }

  private async onMessage(message: WebviewMessage): Promise<void> {
    if (message.type === 'gameOver') {
      if (isSport(message.sport) && typeof message.score === 'number' && Number.isFinite(message.score)) {
        await this.records.submit(message.sport, Math.floor(message.score));
      }
      return;
    }
    if (message.type === 'ready') {
      this.panel.webview.postMessage({ type: 'records', records: this.records.all() });
    }
  }

  private renderHtml(): string {
    const webview = this.panel.webview;
    const uri = (...path: string[]) => webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, ...path));
    return /* html */ `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src ${webview.cspSource};">
  <link rel="stylesheet" href="${uri('media', 'style.css')}">
  <title>Arcade Sports</title>
</head>
<body>
  <section id="menu">
    <h1>Arcade Sports</h1>
    <p>Enquanto o Claude pensa, escolha um esporte:</p>
    <div class="sports" id="sports"></div>
  </section>

  <section id="game" hidden>
    <header>
      <button id="back" class="link">← Menu</button>
      <span id="score"></span>
      <span id="lives"></span>
      <span id="record"></span>
    </header>
    <div class="stage">
      <canvas id="canvas" width="320" height="240" tabindex="0"></canvas>
      <div id="overlay" hidden></div>
    </div>
    <p class="hint">← → ou A / D ou mouse para mover · Esc volta ao menu</p>
  </section>

  <script type="module" src="${uri('out', 'webview', 'main.js')}"></script>
</body>
</html>`;
  }
}
