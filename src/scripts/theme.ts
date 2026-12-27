export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'promptkit-theme';

export function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'dark' || stored === 'light' ? stored : 'light';
  } catch {
    return 'light';
  }
}

export function getTheme(): Theme {
  const current = document.documentElement.getAttribute('data-theme');
  return current === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0c0f' : '#fafaf9');
  const toggle = document.querySelector<HTMLButtonElement>('#theme-toggle');
  if (toggle) {
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }
  window.dispatchEvent(new CustomEvent('promptkit:theme', { detail: theme }));
}

export function initThemeToggle(): void {
  applyTheme(readStoredTheme());
  const toggle = document.querySelector<HTMLButtonElement>('#theme-toggle');
  if (!toggle || toggle.dataset.themeBound === '1') return;
  toggle.dataset.themeBound = '1';
  toggle.addEventListener('click', () => {
    const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore quota / private mode */
    }
    applyTheme(next);
  });
}
