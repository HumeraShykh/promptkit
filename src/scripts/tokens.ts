const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af]/;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countChars(text: string): number {
  return text.length;
}

export function estimateTokens(text: string): number {
  if (!text) return 0;
  let cjk = 0;
  let rest = '';
  for (const char of text) {
    if (CJK.test(char)) cjk += 1;
    else rest += char;
  }
  const words = countWords(rest);
  const chars = rest.replace(/\s+/g, ' ').trim().length;
  const latin = chars === 0 ? 0 : Math.max(words, Math.ceil(chars / 4));
  return cjk + latin;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatUsd(value: number): string {
  if (value === 0) return '$0.00';
  if (value < 0.0001) return `$${value.toExponential(2)}`;
  if (value < 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(4)}`;
}
