import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { isSport, RecordsStore } from './RecordsStore';

/** Messages the webview sends to the extension. */
type WebviewMessage = { type: 'ready' } | { type: 'gameOver'; sport: unknown; score: unknown };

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

  /** Reads media/index.html and replaces the {{...}} placeholders with addresses that are valid inside the webview. */
  private renderHtml(): string {
    const webview = this.panel.webview;
    const uri = (...segments: string[]) =>
      webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, ...segments)).toString();
    const values: Record<string, string> = {
      cspSource: webview.cspSource,
      styleUri: uri('media', 'style.css'),
      scriptUri: uri('out', 'webview', 'main.js'),
    };
    const template = fs.readFileSync(path.join(this.extensionUri.fsPath, 'media', 'index.html'), 'utf8');
    return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key] ?? '');
  }
}
