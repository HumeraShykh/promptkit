type Node3 = { x: number; y: number; z: number };

function rotate(node: Node3, ax: number, ay: number): Node3 {
  const cosy = Math.cos(ay);
  const siny = Math.sin(ay);
  const x1 = node.x * cosy - node.z * siny;
  const z1 = node.x * siny + node.z * cosy;
  const cosx = Math.cos(ax);
  const sinx = Math.sin(ax);
  const y2 = node.y * cosx - z1 * sinx;
  const z2 = node.y * sinx + z1 * cosx;
  return { x: x1, y: y2, z: z2 };
}

export function mountHero(canvas: HTMLCanvasElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const nodes: Node3[] = [];
  const size = 1;
  for (const x of [-size, size]) {
    for (const y of [-size, size]) {
      for (const z of [-size, size]) nodes.push({ x, y, z });
    }
  }
  const extras: Node3[] = [
    { x: 0, y: 1.7, z: 0 },
    { x: 0, y: -1.7, z: 0 },
    { x: 1.7, y: 0, z: 0 },
    { x: -1.7, y: 0, z: 0 },
    { x: 0, y: 0, z: 1.7 },
    { x: 0, y: 0, z: -1.7 },
  ];
  const all = [...nodes, ...extras];
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const dist = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z);
      if (dist === 2) edges.push([i, j]);
    }
  }
  extras.forEach((_, index) => {
    edges.push([nodes.length + index, index % nodes.length]);
  });

  let frame = 0;
  let running = true;
  let pointerX = 0;
  let pointerY = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (time: number) => {
    if (!running) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);

    const ax = 0.45 + pointerY * 0.25 + Math.sin(time / 2400) * 0.08;
    const ay = time / 2800 + pointerX * 0.35;
    const projected = all.map((node) => {
      const spun = rotate(node, ax, ay);
      const depth = 4.2 + spun.z;
      const scale = 92 / depth;
      return {
        x: width / 2 + spun.x * scale * 1.15,
        y: height / 2 + spun.y * scale * 1.15,
        z: spun.z,
      };
    });

    ctx.lineWidth = 1.2;
    for (const [i, j] of edges) {
      const a = projected[i];
      const b = projected[j];
      const alpha = 0.18 + ((a.z + b.z) / 2 + 1.7) * 0.18;
      ctx.strokeStyle = `rgba(154, 164, 232, ${Math.max(0.14, Math.min(0.62, alpha))})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    projected
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((point) => {
        const radius = 3.2 + (point.z + 1.7) * 1.1;
        ctx.beginPath();
        ctx.fillStyle = point.z > 0 ? '#c9ceff' : '#8b93d9';
        ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

    frame = window.requestAnimationFrame(draw);
  };

  const onMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const observer = new IntersectionObserver((entries) => {
    running = entries.some((entry) => entry.isIntersecting);
    if (running) frame = window.requestAnimationFrame(draw);
    else window.cancelAnimationFrame(frame);
  });

  resize();
  observer.observe(canvas);
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onMove);
  frame = window.requestAnimationFrame(draw);
}
