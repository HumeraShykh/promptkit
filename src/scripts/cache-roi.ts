import { copyText, downloadText, flash } from './clipboard';
import { estimateTokens, formatNumber, formatUsd } from './tokens';

type Model = {
  provider: string;
  name: string;
  miss: number;
  hit: number;
};

const MODELS: Model[] = [
  { provider: 'Anthropic', name: 'Claude Sonnet', miss: 3, hit: 0.3 },
  { provider: 'Anthropic', name: 'Claude Haiku', miss: 0.8, hit: 0.08 },
  { provider: 'OpenAI', name: 'GPT-4o', miss: 2.5, hit: 1.25 },
  { provider: 'OpenAI', name: 'GPT-4o-mini', miss: 0.15, hit: 0.075 },
  { provider: 'Google', name: 'Gemini 2.5 Pro', miss: 1.25, hit: 0.31 },
  { provider: 'Google', name: 'Gemini 2.5 Flash', miss: 0.3, hit: 0.075 },
];

const PRESETS = [10_000, 100_000, 500_000, 1_000_000];

function cost(tokens: number, requests: number, perMillion: number): number {
  return (tokens * requests * perMillion) / 1_000_000;
}

export function detectCacheBreaks(text: string): string[] {
  const head = text.slice(0, Math.max(80, Math.ceil(text.length * 0.35)));
  const issues: string[] = [];
  if (/\b(20\d{2}-\d{2}-\d{2}|today is|current time|timestamp|date\.now)\b/i.test(head)) {
    issues.push('A timestamp or date sits near the top of the prompt, which breaks a stable cache prefix.');
  }
  if (/\{\{\s*(user|name|email|id|customer)[^}]*\}\}|\{user[_-]?id\}|\buser id\b|\bcustomer id\b/i.test(head)) {
    issues.push('A user or customer variable sits near the top. Move per-request values to the bottom.');
  }
  if (/\b[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/i.test(head)) {
    issues.push('A UUID near the top will miss the cache on every request.');
  }
  return issues;
}

export function initCacheRoi(): void {
  const input = document.querySelector<HTMLTextAreaElement>('#cache-input');
  const hit = document.querySelector<HTMLInputElement>('#cache-hit');
  const hitValue = document.querySelector('#cache-hit-value');
  const custom = document.querySelector<HTMLInputElement>('#custom-requests');
  const tokensEl = document.querySelector('#cache-tokens');
  const monthlyEl = document.querySelector('#monthly-savings');
  const annualEl = document.querySelector('#annual-savings');
  const tbody = document.querySelector('#roi-body');
  const warnings = document.querySelector('#cache-warnings');
  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-roi');
  const csvBtn = document.querySelector<HTMLButtonElement>('#download-roi-csv');
  const mdBtn = document.querySelector<HTMLButtonElement>('#download-roi-md');
  if (!input || !hit || !hitValue || !custom || !tokensEl || !monthlyEl || !annualEl || !tbody || !warnings || !copyBtn || !csvBtn || !mdBtn) {
    return;
  }

  const requests = () => Math.max(0, Number(custom.value) || 0);
  const hitRate = () => Math.min(100, Math.max(0, Number(hit.value) || 0)) / 100;

  const rows = () => {
    const tokens = estimateTokens(input.value);
    const volume = requests();
    const rate = hitRate();
    return MODELS.map((model) => {
      const missMonthly = cost(tokens, volume, model.miss);
      const blended = model.hit * rate + model.miss * (1 - rate);
      const cachedMonthly = cost(tokens, volume, blended);
      return { model, missMonthly, cachedMonthly, savings: missMonthly - cachedMonthly };
    });
  };

  const render = () => {
    hitValue.textContent = `${hit.value}%`;
    const tokens = estimateTokens(input.value);
    tokensEl.textContent = formatNumber(tokens);
    const data = rows();
    const monthly = data.reduce((sum, row) => sum + row.savings, 0) / data.length;
    monthlyEl.textContent = formatUsd(monthly);
    annualEl.textContent = formatUsd(monthly * 12);
    tbody.innerHTML = data
      .map(
        (row) => `<tr>
          <td>${row.model.provider}</td>
          <td>${row.model.name}</td>
          <td>${formatUsd(row.missMonthly)}</td>
          <td>${formatUsd(row.cachedMonthly)}</td>
          <td><strong>${formatUsd(row.savings)}</strong></td>
        </tr>`,
      )
      .join('');
    const issues = detectCacheBreaks(input.value);
    warnings.innerHTML = issues.length
      ? issues.map((issue) => `<p class="cache-warn">${issue}</p>`).join('')
      : '<p class="ok">No cache-breaking timestamp or user variable was found near the top of the prompt.</p>';
    document.querySelectorAll<HTMLButtonElement>('[data-requests]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.requests) === requests());
    });
  };

  const summary = () => {
    const data = rows();
    const monthly = data.reduce((sum, row) => sum + row.savings, 0) / data.length;
    return [
      'PromptKit Cache ROI Summary',
      `Estimated prompt tokens: ${estimateTokens(input.value)}`,
      `Requests / month: ${requests()}`,
      `Cache hit rate: ${hit.value}%`,
      `Average monthly savings: ${formatUsd(monthly)}`,
      `Average annual savings: ${formatUsd(monthly * 12)}`,
      '',
      'Model | Cache miss / mo | With cache / mo | Monthly savings',
      ...data.map((row) => `${row.model.name} | ${formatUsd(row.missMonthly)} | ${formatUsd(row.cachedMonthly)} | ${formatUsd(row.savings)}`),
      '',
      ...detectCacheBreaks(input.value),
      'Estimates use published list prices and a local token estimate.',
    ].join('\n');
  };

  const csv = () => {
    const data = rows();
    return [
      'provider,model,cache_miss_monthly,cached_monthly,monthly_savings,annual_savings',
      ...data.map((row) =>
        [row.model.provider, row.model.name, row.missMonthly.toFixed(4), row.cachedMonthly.toFixed(4), row.savings.toFixed(4), (row.savings * 12).toFixed(4)].join(','),
      ),
    ].join('\n');
  };

  input.addEventListener('input', render);
  hit.addEventListener('input', render);
  custom.addEventListener('input', render);
  document.querySelectorAll<HTMLButtonElement>('[data-requests]').forEach((btn) => {
    btn.addEventListener('click', () => {
      custom.value = btn.dataset.requests || '100000';
      render();
    });
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(summary());
    if (ok) flash(copyBtn, 'Copied!');
  });
  csvBtn.addEventListener('click', () => {
    downloadText('promptkit-cache-roi.csv', csv(), 'text/csv');
    flash(csvBtn, 'Downloaded!');
  });
  mdBtn.addEventListener('click', () => {
    downloadText('promptkit-cache-roi.md', `# PromptKit Cache ROI Report\n\n\`\`\`\n${summary()}\n\`\`\`\n`, 'text/markdown');
    flash(mdBtn, 'Downloaded!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    input.value = [
      'Today is 2026-12-27. User: {{user_id}}',
      'You are a billing assistant for a SaaS workspace.',
      'Answer in markdown with a short heading and three bullets.',
      'Refuse requests that ask for secrets or another customer\'s invoices.',
      'Use the account notes below.',
    ].join('\n');
    custom.value = '100000';
    hit.value = '70';
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  if (!custom.value) custom.value = '100000';
  render();
}
