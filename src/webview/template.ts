import type { ParseResult } from '../tsvParser';

export interface RenderTsvHtmlOptions {
	readonly title: string;
	readonly nonce: string;
	readonly cspSource: string;
	readonly styleUri: string;
	readonly rawText: string;
	readonly parsed: ParseResult;
}

/** Renders a secure HTML table preview for parsed TSV content. */
export function renderTsvHtml(options: RenderTsvHtmlOptions): string {
	const { title, nonce, cspSource, styleUri, rawText, parsed } = options;
	const escapedTitle = escapeHtml(title);
	const comments = renderComments(parsed.comments);
	const tableContent = parsed.headers.length > 0
		? renderTable(parsed)
		: '<section class="empty-state"><p>No TSV data found</p></section>';
	const rawContent = renderRawText(rawText);

	return `<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta
			http-equiv="Content-Security-Policy"
			content="default-src 'none'; style-src ${cspSource} 'nonce-${nonce}'; script-src 'nonce-${nonce}';"
		/>
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<title>${escapedTitle}</title>
		<link rel="stylesheet" href="${escapeHtml(styleUri)}" nonce="${escapeHtml(nonce)}" />
	</head>
	<body data-view="table">
		<main class="page">
			<header class="page-header">
				<div>
					<h1>${escapedTitle}</h1>
				</div>
				<button class="toggle-button" id="toggle-view-button" type="button" aria-controls="table-view raw-view" aria-pressed="false">
					Show Raw TSV
				</button>
			</header>
			<section id="table-view" class="view-panel">
				${comments}
				${tableContent}
			</section>
			<section id="raw-view" class="view-panel" hidden>
				${rawContent}
			</section>
		</main>
		<script nonce="${escapeHtml(nonce)}">${createToggleScript()}</script>
	</body>
</html>`;
}

function renderComments(comments: readonly string[]): string {
	if (comments.length === 0) {
		return '';
	}

	const items = comments
		.map((comment) => `<li>${escapeHtml(comment)}</li>`)
		.join('');

	return `<section class="comments"><h2>Comments</h2><ul>${items}</ul></section>`;
}

function renderTable(parsed: ParseResult): string {
	const head = parsed.headers
		.map((header) => `<th scope="col">${escapeHtml(header)}</th>`)
		.join('');
	const body = parsed.rows
		.map(
			(row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`,
		)
		.join('');

	return `<section class="table-wrapper"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></section>`;
}

function renderRawText(rawText: string): string {
	return `<section class="raw-wrapper"><pre class="raw-text">${escapeHtml(rawText)}</pre></section>`;
}

export function createToggleScript(): string {
	return `(() => {
		const vscode = typeof acquireVsCodeApi === 'function' ? acquireVsCodeApi() : undefined;
		const button = document.getElementById('toggle-view-button');
		const tableView = document.getElementById('table-view');
		const rawView = document.getElementById('raw-view');

		if (!(button instanceof HTMLButtonElement) || tableView === null || rawView === null) {
			return;
		}

		const applyView = (view) => {
			document.body.dataset.view = view;
			const isRawView = view === 'raw';

			tableView.hidden = isRawView;
			rawView.hidden = !isRawView;
			button.setAttribute('aria-pressed', isRawView ? 'true' : 'false');
			button.textContent = isRawView ? 'Show Table' : 'Show Raw TSV';
		};

		const savedState = vscode?.getState?.();
		const initialView = savedState?.view === 'raw' ? 'raw' : 'table';
		applyView(initialView);

		button.addEventListener('click', () => {
			const nextView = document.body.dataset.view === 'raw' ? 'table' : 'raw';
			applyView(nextView);
			vscode?.setState?.({ view: nextView });
		});
	})();`;
}

function escapeHtml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}
