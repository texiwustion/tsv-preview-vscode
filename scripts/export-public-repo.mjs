import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const OUTPUT_DIRECTORY = join(ROOT, 'release/public-repo');
const { publicRepositoryPaths: PUBLIC_REPOSITORY_PATHS } = JSON.parse(
  readFileSync(join(ROOT, 'release-manifest.json'), 'utf8'),
);

rmSync(OUTPUT_DIRECTORY, { force: true, recursive: true });
mkdirSync(OUTPUT_DIRECTORY, { recursive: true });

for (const relativePath of PUBLIC_REPOSITORY_PATHS) {
  const sourcePath = join(ROOT, relativePath);

  if (!existsSync(sourcePath)) {
    continue;
  }

  const targetPath = join(OUTPUT_DIRECTORY, relativePath);
  cpSync(sourcePath, targetPath, { recursive: true });
}

console.log(`Exported minimal public repository to ${OUTPUT_DIRECTORY}`);
