# Publishing TSV Preview

## 1. Fill in your metadata

Update the placeholder values in [package.json](package.json):

- `publisher`
- `homepage`
- `repository.url`
- `bugs.url`

If you use GitHub and your username is `texiwustion`, a practical setup is:

- `homepage`: `https://github.com/texiwustion/tsv-preview-vscode`
- `repository.url`: `https://github.com/texiwustion/tsv-preview-vscode.git`
- `bugs.url`: `https://github.com/texiwustion/tsv-preview-vscode/issues`

If you later have your own website, you can replace `homepage` with that site.

## 2. Create a Marketplace publisher

1. Go to the VS Marketplace publisher management page: `https://marketplace.visualstudio.com/manage`.
2. Sign in with your Microsoft account.
3. Click **Create publisher**.
4. Fill in:
	- **ID**: this is your `publisher` value in [package.json](package.json)
	- **Name**: display name shown in Marketplace
5. Save it.

Notes:

- `publisher` is not fetched from GitHub.
- You create it manually in Marketplace.
- If `texiwustion` is available, you can use `texiwustion`.
- If it is already taken, choose another unique ID, for example `texiwustion-dev` or `texiwustion-tools`.
- The final `publisher` field in [package.json](package.json) must match that Marketplace publisher ID exactly.

## 3. Create a Personal Access Token

Create an Azure DevOps PAT with **Marketplace > Manage** scope.

You can either:

- run `vsce login <publisher>` once, or
- set `VSCE_PAT` in your shell before publishing

## 4. Validate the release

```bash
pnpm release:check
```

## 5. Package the extension

```bash
pnpm release:package
```

## 6. Publish to the Marketplace

```bash
pnpm release:publish
```

`release:publish` runs a strict check first, so it will stop if the manifest still contains placeholder values.

Before this step, make sure [package.json](package.json) no longer contains:

- `your-publisher-id`
- placeholder GitHub or homepage links

## 7. Export a minimal public repository if needed

```bash
pnpm release:export-public
```

This creates `release/public-repo/` with only the files needed for a clean public repository. Internal planning docs, coverage output, tests, and `.claude/` content are not included.
