import { copyText, downloadText, flash } from './clipboard';
import { highlightJson } from './highlight';
import { autoFixLlmJson, parseJson } from './json-tools';

function linePreview(source: string, line: number, column: number): string {
  const lines = source.split('\n');
  const target = lines[line - 1] ?? '';
  const escaped = target.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const col = Math.max(1, Math.min(column, target.length + 1));
  const before = escaped.slice(0, col - 1);
  const mark = escaped.slice(col - 1, col) || ' ';
  const after = escaped.slice(col);
  return `${String(line).padStart(3, ' ')} | ${before}<span class="bad-col">${mark}</span>${after}`;
}

export function initJsonValidator(): void {
  const input = document.querySelector<HTMLTextAreaElement>('#json-input');
  const status = document.querySelector('#json-status');
  const preview = document.querySelector('#json-preview');
  const errorBox = document.querySelector<HTMLElement>('#json-error');
  const prettyBtn = document.querySelector<HTMLButtonElement>('#pretty-print');
  const minifyBtn = document.querySelector<HTMLButtonElement>('#minify-json');
  const fixBtn = document.querySelector<HTMLButtonElement>('#auto-fix');
  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-json');
  const downloadBtn = document.querySelector<HTMLButtonElement>('#download-json');
  if (!input || !status || !preview || !errorBox || !prettyBtn || !minifyBtn || !fixBtn || !copyBtn || !downloadBtn) return;

  const render = () => {
    const source = input.value;
    if (!source.trim()) {
      status.textContent = 'Paste JSON or LLM structured output to validate.';
      status.className = 'muted';
      preview.innerHTML = '<div class="empty-state"><strong>Preview is empty</strong>Paste JSON or click Load Example to validate and format it here.</div>';
      errorBox.hidden = true;
      return;
    }
    const result = parseJson(source);
    if (result.ok) {
      status.textContent = 'Valid JSON';
      status.className = 'ok';
      preview.innerHTML = highlightJson(JSON.stringify(result.value, null, 2));
      errorBox.hidden = true;
    } else {
      status.textContent = `Invalid JSON at line ${result.issue.line}, column ${result.issue.column}`;
      status.className = 'err';
      preview.innerHTML = highlightJson(source);
      errorBox.hidden = false;
      errorBox.innerHTML = `<strong>${result.issue.message}</strong>
        <p>Line ${result.issue.line}, column ${result.issue.column}</p>
        <div class="line-preview">${linePreview(source, result.issue.line, result.issue.column)}</div>`;
    }
  };

  const applyParsed = (indent: number | null) => {
    const result = parseJson(input.value);
    if (!result.ok) {
      render();
      return;
    }
    input.value = indent === null ? JSON.stringify(result.value) : JSON.stringify(result.value, null, indent);
    render();
  };

  input.addEventListener('input', render);
  prettyBtn.addEventListener('click', () => applyParsed(2));
  minifyBtn.addEventListener('click', () => applyParsed(null));
  fixBtn.addEventListener('click', () => {
    input.value = autoFixLlmJson(input.value);
    const result = parseJson(input.value);
    if (result.ok) input.value = JSON.stringify(result.value, null, 2);
    render();
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(input.value);
    if (ok) flash(copyBtn, 'Copied!');
  });
  downloadBtn.addEventListener('click', () => {
    downloadText('promptkit.json', input.value, 'application/json');
    flash(downloadBtn, 'Downloaded!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    input.value = "```json\n{\n  'ok': true,\n  \"items\": [1, 2, 3,],\n}\n```";
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  render();
}
