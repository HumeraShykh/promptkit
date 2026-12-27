export type PlanId = 'trial' | 'basic' | 'standard' | 'premium' | 'ultra';

export type LicenseState = {
  plan: PlanId;
  key?: string;
  startedAt: number;
  expiresAt?: number;
};

const STORAGE_KEY = 'promptkit-license';
const TRIAL_MS = 7 * 24 * 60 * 60 * 1000;

const PLAN_LABEL: Record<PlanId, string> = {
  trial: 'Trial',
  basic: 'Basic',
  standard: 'Standard',
  premium: 'Premium',
  ultra: 'Ultra',
};

export function readLicense(): LicenseState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LicenseState;
    if (!parsed?.plan || !parsed.startedAt) return null;
    if (parsed.plan === 'trial' && parsed.expiresAt && Date.now() > parsed.expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeLicense(state: LicenseState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function startTrial(): LicenseState {
  const startedAt = Date.now();
  const state: LicenseState = { plan: 'trial', startedAt, expiresAt: startedAt + TRIAL_MS };
  writeLicense(state);
  return state;
}

export function activateLicenseKey(raw: string): { ok: true; state: LicenseState } | { ok: false; error: string } {
  const key = raw.trim().toUpperCase();
  if (!/^PK-PRO-[A-Z0-9-]{4,}$/.test(key)) {
    return { ok: false, error: 'Enter a key that starts with PK-PRO-.' };
  }
  let plan: PlanId = 'standard';
  if (key.includes('ULTRA')) plan = 'ultra';
  else if (key.includes('PREMIUM')) plan = 'premium';
  else if (key.includes('BASIC')) plan = 'basic';
  else if (key.includes('STANDARD') || key.includes('STD')) plan = 'standard';
  const state: LicenseState = { plan, key, startedAt: Date.now() };
  writeLicense(state);
  return { ok: true, state };
}

export function planLabel(state: LicenseState | null): string {
  if (!state) return '';
  if (state.plan === 'trial' && state.expiresAt) {
    const days = Math.max(1, Math.ceil((state.expiresAt - Date.now()) / (24 * 60 * 60 * 1000)));
    return `Trial · ${days}d`;
  }
  return PLAN_LABEL[state.plan];
}

function renderLicenseUi(): void {
  const state = readLicense();
  const badge = document.querySelector<HTMLButtonElement>('#plan-badge');
  const status = document.querySelector('#license-status');
  if (badge) {
    if (state) {
      badge.hidden = false;
      badge.textContent = planLabel(state);
    } else {
      badge.hidden = true;
      badge.textContent = '';
    }
  }
  if (status) {
    status.textContent = state
      ? `${planLabel(state)} is active in this browser.`
      : 'No trial or license is active yet.';
  }
}

function openModal(): void {
  const modal = document.querySelector<HTMLDialogElement>('#license-modal');
  if (!modal) return;
  renderLicenseUi();
  if (!modal.open) modal.showModal();
}

function closeModal(): void {
  document.querySelector<HTMLDialogElement>('#license-modal')?.close();
}

export function initLicense(): void {
  renderLicenseUi();
  document.querySelectorAll<HTMLElement>('[data-open-license]').forEach((el) => {
    if (el.dataset.licenseBound === '1') return;
    el.dataset.licenseBound = '1';
    el.addEventListener('click', (event) => {
      event.preventDefault();
      openModal();
    });
  });

  const modal = document.querySelector<HTMLDialogElement>('#license-modal');
  if (!modal || modal.dataset.bound === '1') return;
  modal.dataset.bound = '1';

  modal.querySelector('#license-close')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  modal.querySelector('#start-trial')?.addEventListener('click', () => {
    startTrial();
    renderLicenseUi();
  });

  modal.querySelector('#activate-license')?.addEventListener('click', () => {
    const input = modal.querySelector<HTMLInputElement>('#license-key');
    const error = modal.querySelector('#license-error');
    const result = activateLicenseKey(input?.value || '');
    if (!result.ok) {
      if (error) error.textContent = result.error;
      return;
    }
    if (error) error.textContent = '';
    if (input) input.value = result.state.key || '';
    renderLicenseUi();
  });
}
