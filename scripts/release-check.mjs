import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const STRICT_MODE = process.argv.includes('--strict');

const releaseManifest = JSON.parse(readFileSync(join(ROOT, 'release-manifest.json'), 'utf8'));
const packageJson = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const requiredFiles = ['.vscodeignore'];
const PLACEHOLDER_PUBLISHERS = new Set(releaseManifest.invalidPublishers);
const PLACEHOLDER_URL_FRAGMENTS = releaseManifest.placeholderUrlFragments;

for (const requiredFile of requiredFiles) {
  if (!existsSync(join(ROOT, requiredFile))) {
    throw new Error(`Missing required release file: ${requiredFile}`);
  }
}

if (!packageJson.name || !packageJson.displayName || !packageJson.description) {
  throw new Error('The package manifest is missing required marketplace metadata.');
}

if (STRICT_MODE) {
  const normalizedPublisher = String(packageJson.publisher ?? '').trim().toLowerCase();

  if (PLACEHOLDER_PUBLISHERS.has(normalizedPublisher)) {
    throw new Error('Replace the placeholder publisher before publishing to Marketplace.');
  }

  const strictFields = [
    ['repository', packageJson.repository],
    ['homepage', packageJson.homepage],
    ['bugs.url', packageJson.bugs?.url],
    ['README.md', existsSync(join(ROOT, 'README.md'))],
    ['LICENSE', existsSync(join(ROOT, 'LICENSE'))],
  ];

  for (const [fieldName, fieldValue] of strictFields) {
    if (!fieldValue) {
      throw new Error(`Missing required publish field: ${fieldName}`);
    }
  }

  const urlsToValidate = [
    String(packageJson.homepage ?? ''),
    typeof packageJson.repository === 'string'
      ? packageJson.repository
      : String(packageJson.repository?.url ?? ''),
    String(packageJson.bugs?.url ?? ''),
  ];

  if (urlsToValidate.some((url) => PLACEHOLDER_URL_FRAGMENTS.some((fragment) => url.includes(fragment)))) {
    throw new Error('Replace placeholder homepage, repository, and bugs URLs before publishing.');
  }
}

console.log(`Release manifest check passed${STRICT_MODE ? ' (strict)' : ''}.`);
