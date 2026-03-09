import { randomBytes } from 'node:crypto';

import * as vscode from 'vscode';

import { parseTsv } from './tsvParser';
import { renderTsvHtml } from './webview/template';

const STYLE_PATH_SEGMENTS = ['src', 'webview', 'style.css'] as const;
const WEBVIEW_ROOT_SEGMENTS = ['src', 'webview'] as const;
/** Provides a read-only TSV table preview inside a VS Code custom editor. */
export class TsvEditorProvider implements vscode.CustomTextEditorProvider {
	public static readonly viewType = 'tsvPreview.editor';

	public constructor(private readonly context: Pick<vscode.ExtensionContext, 'extensionUri'>) {}

	public async resolveCustomTextEditor(
		document: vscode.TextDocument,
		webviewPanel: vscode.WebviewPanel,
	): Promise<void> {
		webviewPanel.webview.options = {
			enableScripts: true,
			localResourceRoots: [
				vscode.Uri.joinPath(this.context.extensionUri, ...WEBVIEW_ROOT_SEGMENTS),
			],
		};

		const update = (): void => {
			webviewPanel.webview.html = this.renderDocument(document, webviewPanel.webview);
		};

		update();

		const changeSubscription = vscode.workspace.onDidChangeTextDocument((event) => {
			if (event.document.uri.toString() === document.uri.toString()) {
				update();
			}
		});

		webviewPanel.onDidDispose?.(() => {
			changeSubscription.dispose();
		});
	}

	private renderDocument(document: vscode.TextDocument, webview: vscode.Webview): string {
		const styleUri = webview.asWebviewUri(
			vscode.Uri.joinPath(this.context.extensionUri, ...STYLE_PATH_SEGMENTS),
		);
		const nonce = getNonce();

		try {
			const rawText = document.getText();

			return renderTsvHtml({
				title: getDocumentTitle(document),
				nonce,
				cspSource: webview.cspSource,
				styleUri: styleUri.toString(),
				rawText,
				parsed: parseTsv(rawText),
			});
		} catch (error) {
			console.error('Failed to render TSV preview', error);

			return renderFallbackHtml({
				title: getDocumentTitle(document),
				nonce,
				cspSource: webview.cspSource,
				styleUri: styleUri.toString(),
			});
		}
	}
}

function getDocumentTitle(document: vscode.TextDocument): string {
	const uri = document.uri;
	const rawPath = typeof uri.path === 'string' ? uri.path : uri.toString();

	return rawPath.split('/').pop() ?? 'TSV Preview';
}

function getNonce(): string {
	return randomBytes(16).toString('base64url');
}

function renderFallbackHtml(options: {
	readonly title: string;
	readonly nonce: string;
	readonly cspSource: string;
	readonly styleUri: string;
}): string {
	const { title, nonce, cspSource, styleUri } = options;

	return `<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta
			http-equiv="Content-Security-Policy"
			content="default-src 'none'; style-src ${cspSource} 'nonce-${nonce}'; script-src 'nonce-${nonce}';"
		/>
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<title>${escapeHtml(title)}</title>
		<link rel="stylesheet" href="${escapeHtml(styleUri)}" nonce="${escapeHtml(nonce)}" />
	</head>
	<body>
		<main class="page">
			<section class="empty-state">
				<p>Unable to render TSV preview</p>
			</section>
		</main>
	</body>
</html>`;
}

function escapeHtml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}
