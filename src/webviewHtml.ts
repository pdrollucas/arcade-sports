import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { fillTemplate } from './template';

/** Reads media/index.html and fills in the addresses that are valid inside the webview. */
export function renderWebviewHtml(webview: vscode.Webview, extensionUri: vscode.Uri): string {
  const uri = (...segments: string[]) =>
    webview.asWebviewUri(vscode.Uri.joinPath(extensionUri, ...segments)).toString();
  const template = fs.readFileSync(path.join(extensionUri.fsPath, 'media', 'index.html'), 'utf8');
  return fillTemplate(template, {
    cspSource: webview.cspSource,
    styleUri: uri('media', 'style.css'),
    scriptUri: uri('out', 'webview', 'main.js'),
  });
}
