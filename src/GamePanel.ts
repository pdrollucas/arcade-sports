import * as vscode from 'vscode';
import type { HostMessage } from '../shared/protocol.js';
import { isWebviewMessage } from './messages';
import { RecordsStore } from './RecordsStore';
import { renderWebviewHtml } from './webviewHtml';

/** Panel (webview) that hosts the games. Only one can exist at a time. */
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
    panel.webview.html = renderWebviewHtml(panel.webview, extensionUri);
    GamePanel.current = new GamePanel(panel, records);
  }

  private constructor(
    private readonly panel: vscode.WebviewPanel,
    private readonly records: RecordsStore,
  ) {
    panel.webview.onDidReceiveMessage((message: unknown) => this.onMessage(message));
    panel.onDidDispose(() => (GamePanel.current = undefined));
  }

  private async onMessage(message: unknown): Promise<void> {
    if (!isWebviewMessage(message)) return;
    if (message.type === 'gameOver') {
      await this.records.submit(message.sport, Math.floor(message.score));
    } else {
      this.send({ type: 'records', records: this.records.all() });
    }
  }

  private send(message: HostMessage): void {
    this.panel.webview.postMessage(message);
  }
}
