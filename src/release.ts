import releaseManifest from '../release-manifest.json';

interface ReleaseManifest {
  readonly internalPathPrefixes: readonly string[];
  readonly internalFilePaths: readonly string[];
  readonly publicRepositoryPaths: readonly string[];
  readonly invalidPublishers: readonly string[];
}

const {
  internalFilePaths,
  internalPathPrefixes,
  invalidPublishers,
  publicRepositoryPaths,
} = releaseManifest as ReleaseManifest;

export const INTERNAL_PATH_PREFIXES = internalPathPrefixes;

const INTERNAL_FILE_PATHS = internalFilePaths;

export const PUBLIC_REPOSITORY_PATHS = publicRepositoryPaths;

const INVALID_PUBLISHERS = new Set(invalidPublishers);

export function assertPublisherIsPublishable(publisher: string): void {
  const normalizedPublisher = publisher.trim().toLowerCase();

  if (INVALID_PUBLISHERS.has(normalizedPublisher)) {
    throw new Error('A real Marketplace publisher ID is required before publishing.');
  }
}

export function isInternalDevelopmentPath(filePath: string): boolean {
  const normalizedPath = normalizePath(filePath);

  return INTERNAL_FILE_PATHS.some((internalPath) => internalPath === normalizedPath)
    || INTERNAL_PATH_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix));
}

export function isPublicRepositoryPath(filePath: string): boolean {
  const normalizedPath = normalizePath(filePath);

  return PUBLIC_REPOSITORY_PATHS.some((allowedPath) => normalizedPath === allowedPath || normalizedPath.startsWith(`${allowedPath}/`));
}

function normalizePath(filePath: string): string {
  return filePath.replaceAll('\\', '/').replace(/^\.\//, '');
}
