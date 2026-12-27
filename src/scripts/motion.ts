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
      el.style.transform = `translate(${(x * 0.28).toFixed(2)}px, ${(y * 0.28).toFixed(2)}px)`;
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
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-inview');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index % 6, 5) * 70}ms`);
    observer.observe(item);
  });
}

function formatCount(value: number, suffix: string): string {
  return `${Math.round(value)}${suffix}`;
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
