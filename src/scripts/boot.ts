import { mountHero } from './hero-3d';
import { initCsvToJsonl } from './csv-to-jsonl';
import { initJsonValidator } from './json-validator';
import { initMcpConfig } from './mcp-config';
import { mountCounters, mountMagnetic, mountMetricPulses, mountReveals, mountStatusBadge } from './motion';
import { initPromptDiff } from './prompt-diff';
import { initRagChunker } from './rag-chunker';
import { initThemeToggle } from './theme';
import { mountTiltCards } from './tilt';
import { initTokenCounter } from './token-counter';

let heroCleanup: (() => void) | null = null;

function markMagnetic(): void {
  document.querySelectorAll<HTMLElement>('.btn, .theme-toggle, .continue-links a').forEach((el) => {
    el.setAttribute('data-magnetic', '');
  });
}

export function boot(): void {
  if (document.body.dataset.promptkitBooted === '1') return;
  document.body.dataset.promptkitBooted = '1';

  heroCleanup?.();
  heroCleanup = null;

  initThemeToggle();
  markMagnetic();
  mountMagnetic();
  mountReveals();
  mountCounters();
  mountMetricPulses();
  mountStatusBadge();
  mountTiltCards();
  document.body.classList.toggle('is-tool', location.pathname.startsWith('/tools/'));

  const canvas = document.querySelector<HTMLCanvasElement>('#hero-canvas');
  if (canvas) {
    const start = () => {
      heroCleanup = mountHero(canvas);
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(start, { timeout: 600 });
    } else {
      window.requestAnimationFrame(start);
    }
  }

  if (document.querySelector('#prompt-input')) initTokenCounter();
  if (document.querySelector('#doc-input')) initRagChunker();
  if (document.querySelector('#json-input')) initJsonValidator();
  if (document.querySelector('#csv-input')) initCsvToJsonl();
  if (document.querySelector('#mcp-client')) initMcpConfig();
  if (document.querySelector('#prompt-a')) initPromptDiff();
}

export function startApp(): void {
  const root = window as Window & { __promptkitStarted?: boolean };
  if (root.__promptkitStarted) return;
  root.__promptkitStarted = true;
  document.addEventListener('astro:page-load', boot);
}
