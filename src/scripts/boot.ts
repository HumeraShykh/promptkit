import { flash } from './clipboard';
import { initCacheRoi } from './cache-roi';
import { initCsvToJsonl } from './csv-to-jsonl';
import { initJsonValidator } from './json-validator';
import { initLicense } from './license';
import { initMcpConfig } from './mcp-config';
import { mountCounters, mountMagnetic, mountMetricPulses, mountReveals, mountScrollMotion, mountStatusBadge } from './motion';
import { initPricing } from './pricing';
import { initPromptDiff } from './prompt-diff';
import { initPromptSecurity } from './prompt-security';
import { initRagChunker } from './rag-chunker';
import { initThemeToggle } from './theme';
import { mountTiltCards } from './tilt';
import { initTokenCounter } from './token-counter';

function markMagnetic(): void {
  document.querySelectorAll<HTMLElement>('.btn, .theme-toggle, .continue-links a').forEach((el) => {
    el.setAttribute('data-magnetic', '');
  });
}

export function boot(): void {
  if (document.body.dataset.promptkitBooted === '1') return;
  document.body.dataset.promptkitBooted = '1';

  initThemeToggle();
  initLicense();
  markMagnetic();
  mountMagnetic();
  mountReveals();
  mountCounters();
  mountMetricPulses();
  mountStatusBadge();
  mountTiltCards();
  mountScrollMotion();
  document.body.classList.toggle('is-tool', location.pathname.startsWith('/tools/'));

  document.querySelector('#clear-tool')?.addEventListener('click', (event) => {
    document.querySelectorAll<HTMLTextAreaElement | HTMLInputElement>('textarea, input[type="text"], input[type="file"], input[type="number"]').forEach((el) => {
      if (el.id === 'license-key') return;
      if (el instanceof HTMLInputElement && el.type === 'file') el.value = '';
      else if (el.id === 'chunk-size') el.value = '500';
      else if (el.id === 'chunk-overlap') el.value = '50';
      else el.value = '';
    });
    const slider = document.querySelector<HTMLInputElement>('#output-tokens');
    if (slider) slider.value = '256';
    const cacheHit = document.querySelector<HTMLInputElement>('#cache-hit');
    if (cacheHit) cacheHit.value = '70';
    const customRequests = document.querySelector<HTMLInputElement>('#custom-requests');
    if (customRequests) customRequests.value = '100000';
    const userSelect = document.querySelector<HTMLSelectElement>('#map-user');
    if (userSelect) userSelect.dataset.ready = '';
    document.querySelectorAll('textarea, input, select').forEach((el) => {
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    flash(event.currentTarget as HTMLButtonElement, 'Cleared!');
  });

  if (document.querySelector('#prompt-input')) initTokenCounter();
  if (document.querySelector('#doc-input')) initRagChunker();
  if (document.querySelector('#json-input')) initJsonValidator();
  if (document.querySelector('#csv-input')) initCsvToJsonl();
  if (document.querySelector('#mcp-client')) initMcpConfig();
  if (document.querySelector('#prompt-a')) initPromptDiff();
  if (document.querySelector('#security-input')) initPromptSecurity();
  if (document.querySelector('#cache-input')) initCacheRoi();
  if (document.querySelector('#billing-toggle')) initPricing();
}

export function startApp(): void {
  const root = window as Window & { __promptkitStarted?: boolean };
  if (root.__promptkitStarted) return;
  root.__promptkitStarted = true;
  document.addEventListener('astro:page-load', boot);
}
