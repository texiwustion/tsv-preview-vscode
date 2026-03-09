export interface ParseResult {
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly comments: readonly string[];
}

const COMMENT_PREFIX = '#';
const TAB_DELIMITER = '\t';

/** Parses TSV text into headers, rows, and stripped comment metadata. */
export function parseTsv(input: string): ParseResult {
  const lines = input.split(/\r?\n/);
  const comments: string[] = [];
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith(COMMENT_PREFIX)) {
      comments.push(line.slice(COMMENT_PREFIX.length).trim());
      continue;
    }

    if (line.trim().length > 0) {
      dataLines.push(line);
    }
  }

  if (dataLines.length === 0) {
    return {
      headers: [],
      rows: [],
      comments,
    };
  }

  const [headerLine, ...rowLines] = dataLines;
  const headers = headerLine.split(TAB_DELIMITER);
  const width = headers.length;

  return {
    headers,
    rows: rowLines.map((line) => normalizeRow(line.split(TAB_DELIMITER), width)),
    comments,
  };
}

function normalizeRow(row: readonly string[], width: number): readonly string[] {
  const normalized = row.slice(0, width);

  while (normalized.length < width) {
    normalized.push('');
  }

  return normalized;
}
