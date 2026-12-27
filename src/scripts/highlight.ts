export function highlightJson(source: string): string {
  const escaped = source
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[{}\[\],]/g,
    (match, str, colon, bool) => {
      if (str) {
        return colon
          ? `<span class="tok-key">${str}</span><span class="tok-punc">${colon}</span>`
          : `<span class="tok-str">${str}</span>`;
      }
      if (bool) return `<span class="tok-bool">${match}</span>`;
      if (/^-?\d/.test(match)) return `<span class="tok-num">${match}</span>`;
      return `<span class="tok-punc">${match}</span>`;
    },
  );
}

export function highlightToml(source: string): string {
  return source
    .split('\n')
    .map((line) => {
      const escaped = line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      if (/^\s*#/.test(line) || /^\s*\[/.test(line)) {
        return `<span class="${/^\s*#/.test(line) ? 'tok-comment' : 'tok-key'}">${escaped}</span>`;
      }
      return escaped.replace(
        /^(\s*)([A-Za-z0-9_]+)(\s*=\s*)(.*)$/,
        '$1<span class="tok-key">$2</span><span class="tok-punc">$3</span><span class="tok-str">$4</span>',
      );
    })
    .join('\n');
}
