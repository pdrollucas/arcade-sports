import * as vscode from 'vscode';
import { GamePanel } from './GamePanel';
import { RecordsStore } from './RecordsStore';

export function activate(context: vscode.ExtensionContext): void {
  const records = new RecordsStore(context.globalState);

  context.subscriptions.push(
    vscode.commands.registerCommand('arcadeSports.play', () => GamePanel.show(context.extensionUri, records)),
  );

  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 0);
  statusBar.text = '$(play) Arcade Sports';
  statusBar.tooltip = 'Jogar enquanto espera o Claude';
  statusBar.command = 'arcadeSports.play';
  statusBar.show();
  context.subscriptions.push(statusBar);
}

export function deactivate(): void {}
