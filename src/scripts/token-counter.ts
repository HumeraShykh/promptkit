import { copyText, downloadText, flash } from './clipboard';
import { countChars, countWords, estimateTokens, formatNumber, formatUsd } from './tokens';

type Model = {
  provider: string;
  name: string;
  input: number;
  output: number;
};

const MODELS: Model[] = [
  { provider: 'OpenAI', name: 'GPT-4o', input: 2.5, output: 10 },
  { provider: 'OpenAI', name: 'GPT-4.1', input: 2, output: 8 },
  { provider: 'OpenAI', name: 'o3-mini', input: 1.1, output: 4.4 },
  { provider: 'Anthropic', name: 'Claude 3.7 Sonnet', input: 3, output: 15 },
  { provider: 'Anthropic', name: 'Claude Haiku', input: 0.8, output: 4 },
  { provider: 'Google', name: 'Gemini 2.5 Pro', input: 1.25, output: 10 },
  { provider: 'Google', name: 'Gemini 2.5 Flash', input: 0.3, output: 2.5 },
  { provider: 'xAI', name: 'Grok 3', input: 3, output: 15 },
  { provider: 'xAI', name: 'Grok 3 Mini', input: 0.3, output: 0.5 },
];

function cost(tokens: number, perMillion: number): number {
  return (tokens / 1_000_000) * perMillion;
}

export function initTokenCounter(): void {
  const input = document.querySelector<HTMLTextAreaElement>('#prompt-input');
  const slider = document.querySelector<HTMLInputElement>('#output-tokens');
  const sliderValue = document.querySelector('#output-tokens-value');
  const wordsEl = document.querySelector('#stat-words');
  const charsEl = document.querySelector('#stat-chars');
  const tokensEl = document.querySelector('#stat-tokens');
  const outEl = document.querySelector('#stat-output');
  const tbody = document.querySelector('#cost-body');
  const copyBtn = document.querySelector<HTMLButtonElement>('#copy-summary');
  const downloadBtn = document.querySelector<HTMLButtonElement>('#download-summary');
  if (!input || !slider || !sliderValue || !wordsEl || !charsEl || !tokensEl || !outEl || !tbody || !copyBtn || !downloadBtn) return;

  const render = () => {
    const text = input.value;
    const words = countWords(text);
    const chars = countChars(text);
    const tokens = estimateTokens(text);
    const outputTokens = Number(slider.value);
    sliderValue.textContent = formatNumber(outputTokens);
    wordsEl.textContent = formatNumber(words);
    charsEl.textContent = formatNumber(chars);
    tokensEl.textContent = formatNumber(tokens);
    outEl.textContent = formatNumber(outputTokens);

    tbody.innerHTML = MODELS.map((model) => {
      const inputCost = cost(tokens, model.input);
      const outputCost = cost(outputTokens, model.output);
      const total = inputCost + outputCost;
      return `<tr>
        <td>${model.provider}</td>
        <td>${model.name}</td>
        <td>${formatUsd(inputCost)}</td>
        <td>${formatUsd(outputCost)}</td>
        <td><strong>${formatUsd(total)}</strong></td>
      </tr>`;
    }).join('');
  };

  const summary = () => {
    const text = input.value;
    const tokens = estimateTokens(text);
    const outputTokens = Number(slider.value);
    const lines = [
      'PromptKit Token & Cost Summary',
      `Words: ${countWords(text)}`,
      `Characters: ${countChars(text)}`,
      `Estimated input tokens: ${tokens}`,
      `Assumed output tokens: ${outputTokens}`,
      '',
      'Model | Input | Output | Total',
      ...MODELS.map((model) => {
        const inputCost = cost(tokens, model.input);
        const outputCost = cost(outputTokens, model.output);
        return `${model.name} | ${formatUsd(inputCost)} | ${formatUsd(outputCost)} | ${formatUsd(inputCost + outputCost)}`;
      }),
      '',
      'Token counts are local estimates. Prices are published list prices per 1M tokens and may change.',
    ];
    return lines.join('\n');
  };

  input.addEventListener('input', render);
  slider.addEventListener('input', render);
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(summary());
    if (ok) flash(copyBtn, 'Copied!');
  });
  downloadBtn.addEventListener('click', () => {
    downloadText('promptkit-token-summary.txt', summary());
    flash(downloadBtn, 'Downloaded!');
  });
  document.querySelector('#load-example')?.addEventListener('click', (event) => {
    input.value =
      'You are a careful editor. Summarize the notes below in five bullets. Keep every name, flag missing dates, and do not invent facts.';
    slider.value = '512';
    render();
    flash(event.currentTarget as HTMLButtonElement, 'Loaded!');
  });
  render();
}
