const MONTHLY = {
  basic: 4,
  standard: 9,
  premium: 15,
  ultra: 40,
} as const;

function money(value: number): string {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export function initPricing(): void {
  const toggle = document.querySelector<HTMLInputElement>('#billing-toggle');
  if (!toggle) return;

  const render = () => {
    const yearly = toggle.checked;
    document.querySelectorAll<HTMLElement>('[data-plan-price]').forEach((el) => {
      const plan = el.dataset.planPrice as keyof typeof MONTHLY;
      const monthly = MONTHLY[plan];
      if (!monthly) return;
      const shown = yearly ? monthly * 0.8 : monthly;
      el.textContent = money(shown);
    });
    document.querySelectorAll<HTMLElement>('[data-plan-period]').forEach((el) => {
      el.textContent = yearly ? '/mo, billed yearly' : '/mo';
    });
  };

  toggle.addEventListener('change', render);
  render();
}
