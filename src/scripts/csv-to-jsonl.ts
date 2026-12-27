import { copyText, downloadText, flash } from './clipboard';
import { parseCsv, rowsToJsonl, type FineTuneFormat, type RoleMap } from './csv';

function fillSelect(select: HTMLSelectElement, headers: string[], optional: boolean): void {
  const current = select.value;
  select.innerHTML = `${optional ? '<option value="">— none —</option>' : ''}${headers
    .map((header, index) => `<option value="${index}">${header || `Column ${index + 1}`}</option>`)
    .join('')}`;
  if ([...select.options].some((option) => option.value === current)) select.value = current;
}

function guess(headers: string[], names: string[]): string {
  const index = headers.findIndex((header) => names.includes(header.trim().toLowerCase()));
  return index >= 0 ? String(index) : '';
}

export function initCsvToJsonl(): void {
  const input = document.querySelector<HTMLTextAreaElement>('#csv-input');
  const fileInput = document.querySelector<HTMLInputElement>('#csv-file');
  const systemSelect = document.querySelector<HTMLSelectElement>('#map-system');
  const userSelect = document.querySelector<HTMLSelectElement>('#map-user');
  const assistantSelect = document.querySelector<HTMLSelectElement>('#map-assistant');
  const formatSelect = document.querySelector<HTMLSelectElement>('#jsonl-format');
  const preview = document.querySelector('#jsonl-preview');
  const countEl = document.querySelector('#jsonl-count');
  const downloadBtn = document.querySelector<HTMLButtonElement>('#download-jsonl');
  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-jsonl');
  if (!input || !systemSelect || !userSelect || !assistantSelect || !formatSelect || !preview || !countEl || !downloadBtn || !copyBtn) return;

  let jsonl = '';

  const render = () => {
    const rows = parseCsv(input.value);
    const headers = rows[0] ?? [];
    fillSelect(systemSelect, headers, true);
    fillSelect(userSelect, headers, false);
    fillSelect(assistantSelect, headers, true);
    if (!systemSelect.value) systemSelect.value = guess(headers, ['system', 'system_prompt', 'instruction']);
    if (!userSelect.dataset.ready) {
      userSelect.value = guess(headers, ['user', 'prompt', 'question', 'input']) || (headers.length ? '0' : '');
      assistantSelect.value = guess(headers, ['assistant', 'completion', 'answer', 'output', 'response']);
      userSelect.dataset.ready = '1';
    }

    const map: RoleMap = {
      system: systemSelect.value === '' ? undefined : Number(systemSelect.value),
      user: userSelect.value === '' ? undefined : Number(userSelect.value),
      assistant: assistantSelect.value === '' ? undefined : Number(assistantSelect.value),
    };
    const lines = rowsToJsonl(rows, map, formatSelect.value as FineTuneFormat);
    jsonl = lines.join('\n');
    countEl.textContent = String(lines.length);
    preview.textContent = jsonl || 'Paste a CSV or click Load Example to preview JSONL lines.';
  };

  input.addEventListener('input', () => {
    userSelect.dataset.ready = '';
    render();
  });
  [systemSelect, userSelect, assistantSelect, formatSelect].forEach((el) => el.addEventListener('change', render));
  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    input.value = await file.text();
    userSelect.dataset.ready = '';
    render();
  });
  downloadBtn.addEventListener('click', () => {
    downloadText('promptkit-finetune.jsonl', jsonl, 'application/jsonl');
    flash(downloadBtn, 'Downloaded!');
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(jsonl);
    if (ok) flash(copyBtn, 'Copied!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    input.value = [
      'system,user,assistant',
      'You are a concise tutor.,What is a token?,A token is a chunk of text a model reads or writes.',
      'You are a concise tutor.,Why chunk documents?,Smaller passages retrieve more precisely.',
    ].join('\n');
    userSelect.dataset.ready = '';
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  render();
}
