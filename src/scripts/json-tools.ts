export type JsonIssue = {
  message: string;
  line: number;
  column: number;
  index: number;
};

export function locate(source: string, index: number): { line: number; column: number } {
  const slice = source.slice(0, Math.max(0, index));
  const lines = slice.split('\n');
  return { line: lines.length, column: (lines.at(-1)?.length ?? 0) + 1 };
}

export function parseJson(source: string): { ok: true; value: unknown } | { ok: false; issue: JsonIssue } {
  try {
    return { ok: true, value: JSON.parse(source) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON';
    const posMatch = message.match(/position\s+(\d+)/i);
    const lineMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    let index = posMatch ? Number(posMatch[1]) : 0;
    if (!posMatch) {
      const scan = scanJson(source);
      if (scan) return { ok: false, issue: scan };
    }
    const loc = lineMatch
      ? { line: Number(lineMatch[1]), column: Number(lineMatch[2]) }
      : locate(source, index);
    return { ok: false, issue: { message, line: loc.line, column: loc.column, index } };
  }
}

function scanJson(source: string): JsonIssue | null {
  let i = 0;
  const fail = (message: string): JsonIssue => {
    const loc = locate(source, i);
    return { message, line: loc.line, column: loc.column, index: i };
  };
  const skip = () => {
    while (i < source.length && /\s/.test(source[i])) i += 1;
  };
  const parseString = () => {
    if (source[i] !== '"') return fail('Expected a double-quoted string');
    i += 1;
    while (i < source.length) {
      const ch = source[i];
      if (ch === '"') {
        i += 1;
        return null;
      }
      if (ch === '\\') i += 2;
      else i += 1;
    }
    return fail('Unterminated string');
  };
  const parseValue = (): JsonIssue | null => {
    skip();
    const ch = source[i];
    if (ch === '{') return parseObject();
    if (ch === '[') return parseArray();
    if (ch === '"') return parseString();
    if (source.startsWith('true', i)) {
      i += 4;
      return null;
    }
    if (source.startsWith('false', i)) {
      i += 5;
      return null;
    }
    if (source.startsWith('null', i)) {
      i += 4;
      return null;
    }
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const match = source.slice(i).match(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      if (!match) return fail('Invalid number');
      i += match[0].length;
      return null;
    }
    return fail(ch ? `Unexpected token '${ch}'` : 'Unexpected end of JSON');
  };
  const parseObject = (): JsonIssue | null => {
    i += 1;
    skip();
    if (source[i] === '}') {
      i += 1;
      return null;
    }
    while (i < source.length) {
      skip();
      const keyError = parseString();
      if (keyError) return keyError;
      skip();
      if (source[i] !== ':') return fail("Expected ':' after object key");
      i += 1;
      const valueError = parseValue();
      if (valueError) return valueError;
      skip();
      if (source[i] === '}') {
        i += 1;
        return null;
      }
      if (source[i] !== ',') return fail("Expected ',' or '}' in object");
      i += 1;
      skip();
      if (source[i] === '}') return fail('Trailing commas are not valid JSON');
    }
    return fail('Unterminated object');
  };
  const parseArray = (): JsonIssue | null => {
    i += 1;
    skip();
    if (source[i] === ']') {
      i += 1;
      return null;
    }
    while (i < source.length) {
      const valueError = parseValue();
      if (valueError) return valueError;
      skip();
      if (source[i] === ']') {
        i += 1;
        return null;
      }
      if (source[i] !== ',') return fail("Expected ',' or ']' in array");
      i += 1;
      skip();
      if (source[i] === ']') return fail('Trailing commas are not valid JSON');
    }
    return fail('Unterminated array');
  };

  skip();
  const error = parseValue();
  if (error) return error;
  skip();
  if (i < source.length) return fail('Unexpected extra content after JSON');
  return null;
}

export function autoFixLlmJson(raw: string): string {
  let text = raw.trim();
  const fence = text.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if (fence) text = fence[1].trim();
  text = text.replace(/^```(?:json|JSON)?\s*/i, '').replace(/```$/i, '').trim();
  text = text.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

  let out = '';
  let inDouble = false;
  let inSingle = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const prev = text[i - 1];
    if (!inSingle && ch === '"' && prev !== '\\') {
      inDouble = !inDouble;
      out += ch;
      continue;
    }
    if (!inDouble && ch === "'" && prev !== '\\') {
      inSingle = !inSingle;
      out += '"';
      continue;
    }
    if (inSingle && ch === '"') {
      out += '\\"';
      continue;
    }
    out += ch;
  }
  text = out;
  text = text.replace(/,\s*([}\]])/g, '$1');
  return text;
}
