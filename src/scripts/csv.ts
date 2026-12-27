export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((entry) => entry.some((value) => value.trim() !== ''));
}

export type RoleMap = {
  system?: number;
  user?: number;
  assistant?: number;
};

export type FineTuneFormat = 'openai' | 'anthropic';

export function rowsToJsonl(rows: string[][], map: RoleMap, format: FineTuneFormat): string[] {
  if (rows.length < 2) return [];
  return rows.slice(1).map((row) => {
    const system = map.system !== undefined ? (row[map.system] ?? '').trim() : '';
    const user = map.user !== undefined ? (row[map.user] ?? '').trim() : '';
    const assistant = map.assistant !== undefined ? (row[map.assistant] ?? '').trim() : '';

    if (format === 'anthropic') {
      const messages = [];
      if (user) messages.push({ role: 'user', content: user });
      if (assistant) messages.push({ role: 'assistant', content: assistant });
      const payload: Record<string, unknown> = { messages };
      if (system) payload.system = system;
      return JSON.stringify(payload);
    }

    const messages = [];
    if (system) messages.push({ role: 'system', content: system });
    if (user) messages.push({ role: 'user', content: user });
    if (assistant) messages.push({ role: 'assistant', content: assistant });
    return JSON.stringify({ messages });
  });
}
