const EASE_MS = 700;

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function mountMagnetic(root: ParentNode = document): void {
  if (reducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    if (el.dataset.magneticBound === '1') return;
    el.dataset.magneticBound = '1';
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate(${(x * 0.28).toFixed(2)}px, ${(y * 0.28 - 2).toFixed(2)}px) scale(1.04)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

export function mountReveals(root: ParentNode = document): void {
  const items = [...root.querySelectorAll<HTMLElement>('.reveal')];
  if (!items.length) return;
  if (reducedMotion()) {
    items.forEach((item) => item.classList.add('is-inview'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-inview', entry.isIntersecting);
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -6% 0px' },
  );
  items.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index % 6, 5) * 70}ms`);
    observer.observe(item);
  });
}

function formatCount(value: number, suffix: string): string {
  return `${Math.round(value)}${suffix}`;
}

export function pulseMetric(el: Element | null): void {
  if (!el || reducedMotion()) return;
  el.classList.remove('metric-pulse');
  void (el as HTMLElement).offsetWidth;
  el.classList.add('metric-pulse');
}

export function mountMetricPulses(): void {
  const selectors = ['#stat-tokens', '#stat-words', '#stat-chars', '#chunk-count', '#json-status', '#jsonl-count', '#token-delta', '#tokens-a', '#tokens-b', '#safety-score', '#monthly-savings'];
  selectors.forEach((selector) => {
    const el = document.querySelector(selector);
    if (!el) return;
    const observer = new MutationObserver(() => pulseMetric(el));
    observer.observe(el, { childList: true, characterData: true, subtree: true });
  });
}

const STATUS_LINES = [
  'Local in this browser',
  'No upload, no account',
  'Eight tools, one studio',
];

export function mountStatusBadge(): void {
  const badge = document.querySelector<HTMLElement>('#live-status');
  if (!badge) return;
  if (reducedMotion()) return;
  let index = 0;
  const tick = () => {
    if (!document.body.contains(badge)) return;
    index = (index + 1) % STATUS_LINES.length;
    badge.classList.remove('status-swap');
    void badge.offsetWidth;
    badge.textContent = STATUS_LINES[index];
    badge.classList.add('status-swap');
    window.setTimeout(tick, 2600);
  };
  window.setTimeout(tick, 2600);
}

export function mountCounters(root: ParentNode = document): void {
  const counters = [...root.querySelectorAll<HTMLElement>('[data-count]')];
  if (!counters.length) return;

  const run = (el: HTMLElement) => {
    const target = Number(el.dataset.count || '0');
    const suffix = el.dataset.suffix || '';
    if (reducedMotion()) {
      el.textContent = formatCount(target, suffix);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / EASE_MS);
      const eased = 1 - (1 - t) ** 3;
      el.textContent = formatCount(target * eased, suffix);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );
  counters.forEach((counter) => observer.observe(counter));
}

let scrollCleanup: (() => void) | null = null;

export function mountScrollMotion(): void {
  scrollCleanup?.();
  scrollCleanup = null;

  const progress = document.querySelector<HTMLElement>('#scroll-progress');
  const stage = document.querySelector<HTMLElement>('.mind-stage');
  const shapes = [...document.querySelectorAll<HTMLElement>('.orb, .shape')];
  let frame = 0;

  const update = () => {
    frame = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (reducedMotion()) return;
    const y = window.scrollY;
    if (stage) {
      const zoom = 1 - Math.min(0.12, y / 1800);
      const shift = Math.min(28, y * 0.04);
      stage.style.transform = `translate3d(0, ${shift}px, 0) scale(${zoom})`;
    }
    shapes.forEach((shape, index) => {
      const dir = index % 2 === 0 ? 1 : -1;
      shape.style.setProperty('--parallax', `${(y * 0.08 * dir).toFixed(1)}px`);
    });
  };

  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  scrollCleanup = () => {
    window.removeEventListener('scroll', onScroll);
    if (frame) window.cancelAnimationFrame(frame);
  };
}
