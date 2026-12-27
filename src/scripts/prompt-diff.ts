import { copyText, flash } from './clipboard';
import { estimateTokens, formatNumber } from './tokens';

type DiffOp = { type: 'equal' | 'add' | 'del'; text: string };

function lcsDiff(a: string[], b: string[]): DiffOp[] {
  const rows = a.length;
  const cols = b.length;
  const dp: number[][] = Array.from({ length: rows + 1 }, () => Array(cols + 1).fill(0));
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < rows && j < cols) {
    if (a[i] === b[j]) {
      ops.push({ type: 'equal', text: a[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: 'del', text: a[i] });
      i += 1;
    } else {
      ops.push({ type: 'add', text: b[j] });
      j += 1;
    }
  }
  while (i < rows) {
    ops.push({ type: 'del', text: a[i] });
    i += 1;
  }
  while (j < cols) {
    ops.push({ type: 'add', text: b[j] });
    j += 1;
  }
  return ops;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSide(ops: DiffOp[], side: 'left' | 'right'): string {
  return ops
    .filter((op) => (side === 'left' ? op.type !== 'add' : op.type !== 'del'))
    .map((op) => {
      const cls = op.type === 'equal' ? '' : side === 'left' ? 'del' : 'add';
      const words = op.text.split(/(\s+)/);
      const inner =
        op.type === 'equal'
          ? escapeHtml(op.text)
          : words
              .map((word) => (word.trim() ? `<span class="chg">${escapeHtml(word)}</span>` : escapeHtml(word)))
              .join('');
      return `<div class="${cls}">${inner || ' '}</div>`;
    })
    .join('');
}

const FILLER = [
  /\bplease\b/gi,
  /\bkindly\b/gi,
  /\bjust\b/gi,
  /\bactually\b/gi,
  /\bbasically\b/gi,
  /\breally\b/gi,
  /\bvery\b/gi,
  /\bin order to\b/gi,
  /\bi would like you to\b/gi,
  /\bi want you to\b/gi,
  /\bcould you please\b/gi,
  /\bwould you please\b/gi,
  /\bas an ai(?: language model)?\b/gi,
];

export function compressPrompt(text: string): string {
  let next = text.replace(/\r\n/g, '\n');
  for (const pattern of FILLER) next = next.replace(pattern, ' ');
  next = next
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.;:!?])/g, '$1')
    .trim();
  return next;
}

export function initPromptDiff(): void {
  const left = document.querySelector<HTMLTextAreaElement>('#prompt-a');
  const right = document.querySelector<HTMLTextAreaElement>('#prompt-b');
  const leftView = document.querySelector('#diff-a');
  const rightView = document.querySelector('#diff-b');
  const deltaEl = document.querySelector('#token-delta');
  const leftTokens = document.querySelector('#tokens-a');
  const rightTokens = document.querySelector('#tokens-b');
  const compressBtn = document.querySelector<HTMLButtonElement>('#compress-prompt');
  const savings = document.querySelector('#compress-savings');
  const compressedOut = document.querySelector<HTMLTextAreaElement>('#compressed-out');
  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-compressed');
  if (!left || !right || !leftView || !rightView || !deltaEl || !leftTokens || !rightTokens || !compressBtn || !savings || !compressedOut || !copyBtn) return;

  const render = () => {
    const aTokens = estimateTokens(left.value);
    const bTokens = estimateTokens(right.value);
    leftTokens.textContent = formatNumber(aTokens);
    rightTokens.textContent = formatNumber(bTokens);
    const delta = bTokens - aTokens;
    deltaEl.textContent = `${delta > 0 ? '+' : ''}${formatNumber(delta)} tokens`;
    const ops = lcsDiff(left.value.split('\n'), right.value.split('\n'));
    const empty = !left.value.trim() && !right.value.trim();
    const emptyState = `<div class="empty-state"><strong>No diff yet</strong>Paste two prompts above or click Load Example to inspect token and line changes.</div>`;
    leftView.innerHTML = empty ? emptyState : renderSide(ops, 'left') || '<div class="muted">Prompt A is empty.</div>';
    rightView.innerHTML = empty ? emptyState : renderSide(ops, 'right') || '<div class="muted">Prompt B is empty.</div>';
  };

  left.addEventListener('input', render);
  right.addEventListener('input', render);
  compressBtn.addEventListener('click', () => {
    const before = estimateTokens(left.value);
    const compressed = compressPrompt(left.value);
    compressedOut.value = compressed;
    right.value = compressed;
    const after = estimateTokens(compressed);
    const saved = before - after;
    const pct = before ? Math.round((saved / before) * 100) : 0;
    savings.textContent = `Before ${formatNumber(before)} tokens · after ${formatNumber(after)} · saved ${formatNumber(saved)} (${pct}%)`;
    render();
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(compressedOut.value);
    if (ok) flash(copyBtn, 'Copied!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    left.value = 'Please write a very clear summary of the notes and kindly keep every name.';
    right.value = 'Write a clear summary of the notes. Keep every name.';
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  render();
}
