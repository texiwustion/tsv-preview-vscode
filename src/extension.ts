import * as vscode from 'vscode';

import { TsvEditorProvider } from './tsvProvider';

/** Activates the extension and registers the TSV custom editor provider. */
export function activate(context: vscode.ExtensionContext): void {
	const provider = new TsvEditorProvider(context);

	context.subscriptions.push(
		vscode.window.registerCustomEditorProvider(TsvEditorProvider.viewType, provider, {
			webviewOptions: {
				retainContextWhenHidden: true,
			},
		}),
	);
}

/** Deactivates the extension. */
export function deactivate(): void {}
