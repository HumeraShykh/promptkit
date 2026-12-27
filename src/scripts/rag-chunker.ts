import { copyText, downloadText, flash } from './clipboard';
import { estimateTokens } from './tokens';

type Unit = 'chars' | 'tokens';
type Mode = 'paragraph' | 'sentence' | 'heading';

type Chunk = {
  index: number;
  text: string;
  tokens: number;
  chars: number;
};

const COLORS = ['#5e6ad2', '#4b5568', '#3f4a63', '#55607a', '#46506a', '#5a647c'];

function splitUnits(text: string, mode: Mode): string[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];
  if (mode === 'paragraph') return normalized.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  if (mode === 'heading') {
    const parts = normalized.split(/(?=^#{1,6}\s)/m).map((part) => part.trim()).filter(Boolean);
    return parts.length ? parts : [normalized];
  }
  return normalized
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function measure(text: string, unit: Unit): number {
  return unit === 'tokens' ? estimateTokens(text) : text.length;
}

function takeOverlap(text: string, overlap: number, unit: Unit): string {
  if (overlap <= 0 || !text) return '';
  if (unit === 'chars') return text.slice(Math.max(0, text.length - overlap));
  const words = text.split(/(\s+)/);
  let acc = '';
  for (let i = words.length - 1; i >= 0; i -= 1) {
    const next = words[i] + acc;
    if (estimateTokens(next) > overlap && acc) break;
    acc = next;
  }
  return acc.trimStart();
}

export function chunkDocument(text: string, size: number, overlap: number, unit: Unit, mode: Mode): Chunk[] {
  const pieces = splitUnits(text, mode);
  const chunks: Chunk[] = [];
  let current = '';

  const pushCurrent = () => {
    const value = current.trim();
    if (!value) return;
    chunks.push({
      index: chunks.length + 1,
      text: value,
      tokens: estimateTokens(value),
      chars: value.length,
    });
    current = takeOverlap(value, overlap, unit);
  };

  for (const piece of pieces) {
    const candidate = current ? `${current}${mode === 'sentence' ? ' ' : '\n\n'}${piece}` : piece;
    if (measure(candidate, unit) <= size || !current) {
      if (measure(piece, unit) > size && !current) {
        let rest = piece;
        while (measure(rest, unit) > size) {
          if (unit === 'chars') {
            current = rest.slice(0, size);
            rest = rest.slice(Math.max(1, size - overlap));
          } else {
            const words = rest.split(/\s+/);
            let built = '';
            let used = 0;
            while (used < words.length) {
              const next = built ? `${built} ${words[used]}` : words[used];
              if (estimateTokens(next) > size && built) break;
              built = next;
              used += 1;
            }
            current = built;
            rest = words.slice(Math.max(1, used - Math.ceil(overlap / 2))).join(' ');
          }
          pushCurrent();
        }
        current = current ? `${current}${mode === 'sentence' ? ' ' : '\n\n'}${rest}` : rest;
      } else {
        current = candidate;
      }
    } else {
      pushCurrent();
      current = current ? `${current}${mode === 'sentence' ? ' ' : '\n\n'}${piece}` : piece;
    }
  }
  if (current.trim()) {
    chunks.push({
      index: chunks.length + 1,
      text: current.trim(),
      tokens: estimateTokens(current.trim()),
      chars: current.trim().length,
    });
  }
  return chunks;
}

function toMarkdown(chunks: Chunk[]): string {
  return chunks
    .map((chunk) => `## Chunk ${chunk.index} · ${chunk.tokens} tokens\n\n${chunk.text}`)
    .join('\n\n');
}

export function initRagChunker(): void {
  const input = document.querySelector<HTMLTextAreaElement>('#doc-input');
  const sizeInput = document.querySelector<HTMLInputElement>('#chunk-size');
  const overlapInput = document.querySelector<HTMLInputElement>('#chunk-overlap');
  const unitSelect = document.querySelector<HTMLSelectElement>('#chunk-unit');
  const modeSelect = document.querySelector<HTMLSelectElement>('#chunk-mode');
  const fileInput = document.querySelector<HTMLInputElement>('#doc-file');
  const dropzone = document.querySelector<HTMLElement>('#dropzone');
  const list = document.querySelector('#chunk-list');
  const countEl = document.querySelector('#chunk-count');
  const exportJson = document.querySelector<HTMLButtonElement>('#export-json');
  const exportMd = document.querySelector<HTMLButtonElement>('#export-md');
  const copyJson = document.querySelector<HTMLButtonElement>('#copy-json');
  if (!input || !sizeInput || !overlapInput || !unitSelect || !modeSelect || !list || !countEl || !exportJson || !exportMd || !copyJson) return;

  let latest: Chunk[] = [];

  const render = () => {
    latest = chunkDocument(
      input.value,
      Math.max(1, Number(sizeInput.value) || 1),
      Math.max(0, Number(overlapInput.value) || 0),
      unitSelect.value as Unit,
      modeSelect.value as Mode,
    );
    countEl.textContent = String(latest.length);
    list.innerHTML = latest
      .map((chunk) => {
        const color = COLORS[(chunk.index - 1) % COLORS.length];
        return `<article class="chunk" style="border-color:${color}66;box-shadow:inset 3px 0 0 ${color}">
          <header><span>Chunk ${chunk.index}</span><span>${chunk.tokens} tokens · ${chunk.chars} chars</span></header>
          <div>${chunk.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div>
        </article>`;
      })
      .join('') || `<div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <rect x="4" y="4" width="7" height="7" rx="1.4" />
            <rect x="13" y="4" width="7" height="7" rx="1.4" />
            <rect x="4" y="13" width="7" height="7" rx="1.4" />
            <rect x="13" y="13" width="7" height="7" rx="1.4" />
          </svg>
          <div><strong>No chunks yet</strong>Paste a document or click Load Example to preview overlapping chunks.</div>
        </div>`;
  };

  const loadFile = async (file: File) => {
    if (!/\.(txt|md|markdown)$/i.test(file.name) && file.type && !file.type.startsWith('text/')) return;
    input.value = await file.text();
    render();
  };

  input.addEventListener('input', render);
  sizeInput.addEventListener('input', render);
  overlapInput.addEventListener('input', render);
  unitSelect.addEventListener('change', render);
  modeSelect.addEventListener('change', render);
  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) void loadFile(file);
  });
  dropzone?.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropzone.classList.add('drag');
  });
  dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('drag'));
  dropzone?.addEventListener('drop', (event) => {
    event.preventDefault();
    dropzone.classList.remove('drag');
    const file = event.dataTransfer?.files?.[0];
    if (file) void loadFile(file);
  });
  exportJson.addEventListener('click', () => {
    downloadText('promptkit-chunks.json', JSON.stringify(latest, null, 2), 'application/json');
    flash(exportJson, 'Downloaded!');
  });
  exportMd.addEventListener('click', () => {
    downloadText('promptkit-chunks.md', toMarkdown(latest), 'text/markdown');
    flash(exportMd, 'Downloaded!');
  });
  copyJson.addEventListener('click', async () => {
    const ok = await copyText(JSON.stringify(latest, null, 2));
    if (ok) flash(copyJson, 'Copied!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    input.value = [
      '# Retrieval notes',
      '',
      'PromptKit chunks documents locally so a retrieval pipeline can index them without uploading source files.',
      '',
      '## Chunk size',
      'Keep chunks large enough to preserve meaning. Overlap helps neighboring passages share context.',
      '',
      '## Export',
      'Inspect each chunk, then export JSON or Markdown for the next local step.',
    ].join('\n');
    sizeInput.value = '180';
    overlapInput.value = '24';
    modeSelect.value = 'heading';
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  render();
}
