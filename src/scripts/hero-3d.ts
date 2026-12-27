type Node3 = { x: number; y: number; z: number };
type Particle = { x: number; y: number; z: number; s: number; p: number };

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

function themePalette() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return dark
    ? {
        line: [165, 180, 252] as const,
        near: '#e0e7ff',
        far: '#818cf8',
        particle: 'rgba(199, 210, 254, 0.55)',
        glow: 'rgba(129, 140, 248, 0.22)',
      }
    : {
        line: [79, 70, 229] as const,
        near: '#4338ca',
        far: '#6366f1',
        particle: 'rgba(79, 70, 229, 0.38)',
        glow: 'rgba(79, 70, 229, 0.12)',
      };
}

export function mountHero(canvas: HTMLCanvasElement): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const nodes: Node3[] = [];
  const size = 1;
  for (const x of [-size, size]) {
    for (const y of [-size, size]) {
      for (const z of [-size, size]) nodes.push({ x, y, z });
    }
  }
  const extras: Node3[] = [
    { x: 0, y: 1.85, z: 0 },
    { x: 0, y: -1.85, z: 0 },
    { x: 1.85, y: 0, z: 0 },
    { x: -1.85, y: 0, z: 0 },
    { x: 0, y: 0, z: 1.85 },
    { x: 0, y: 0, z: -1.85 },
    { x: 1.15, y: 1.15, z: 1.15 },
    { x: -1.15, y: -1.15, z: -1.15 },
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
    edges.push([nodes.length + index, (index + 3) % nodes.length]);
  });

  const particles: Particle[] = Array.from({ length: 22 }, (_, i) => ({
    x: Math.sin(i * 1.7) * 2.4,
    y: Math.cos(i * 1.3) * 1.8,
    z: Math.sin(i * 0.9) * 2.1,
    s: 0.6 + (i % 5) * 0.18,
    p: i * 0.37,
  }));

  let frame = 0;
  let running = true;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let alive = true;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const project = (node: Node3, ax: number, ay: number, width: number, height: number, time: number) => {
    const floated = {
      x: node.x,
      y: node.y + Math.sin(time / 900 + node.x * 2) * 0.04,
      z: node.z,
    };
    const spun = rotate(floated, ax, ay);
    const depth = 4.4 + spun.z - pointerY * 0.15;
    const scale = 98 / depth;
    return {
      x: width / 2 + spun.x * scale * 1.18 + pointerX * 10,
      y: height / 2 + spun.y * scale * 1.18 + pointerY * 8,
      z: spun.z,
    };
  };

  const draw = (time: number) => {
    if (!running || !alive) return;
    pointerX += (targetX - pointerX) * 0.08;
    pointerY += (targetY - pointerY) * 0.08;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const palette = themePalette();
    ctx.clearRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) * 0.42);
    glow.addColorStop(0, palette.glow);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const ax = 0.48 + pointerY * 0.52 + Math.sin(time / 1600) * 0.16;
    const ay = time / 1700 + pointerX * 0.62;
    const projected = all.map((node) => project(node, ax, ay, width, height, time));

    ctx.lineWidth = 1.7;
    ctx.shadowBlur = 16;
    ctx.shadowColor = `rgba(${palette.line.join(',')}, 0.55)`;
    edges.forEach(([i, j], edgeIndex) => {
      const a = projected[i];
      const b = projected[j];
      const alpha = 0.28 + ((a.z + b.z) / 2 + 1.8) * 0.22;
      ctx.strokeStyle = `rgba(${palette.line.join(',')}, ${Math.max(0.22, Math.min(0.92, alpha))})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      const travel = ((time / 900) + edgeIndex * 0.17) % 1;
      const sparkX = a.x + (b.x - a.x) * travel;
      const sparkY = a.y + (b.y - a.y) * travel;
      ctx.beginPath();
      ctx.fillStyle = palette.near;
      ctx.shadowBlur = 18;
      ctx.arc(sparkX, sparkY, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    particles.forEach((particle) => {
      const drift = {
        x: particle.x + Math.sin(time / 1400 + particle.p) * 0.18,
        y: particle.y + Math.cos(time / 1600 + particle.p) * 0.16,
        z: particle.z,
      };
      const point = project(drift, ax * 0.7, ay * 0.7, width, height, time);
      ctx.beginPath();
      ctx.fillStyle = palette.particle;
      ctx.arc(point.x, point.y, particle.s + (point.z + 1.8) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });

    projected
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((point) => {
        const radius = 5.2 + (point.z + 1.8) * 1.7;
        ctx.beginPath();
        ctx.shadowBlur = 18;
        ctx.shadowColor = point.z > 0 ? palette.near : palette.far;
        ctx.fillStyle = point.z > 0 ? palette.near : palette.far;
        ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

    frame = window.requestAnimationFrame(draw);
  };

  const onMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const onLeave = () => {
    targetX = 0;
    targetY = 0;
  };

  const observer = new IntersectionObserver((entries) => {
    running = entries.some((entry) => entry.isIntersecting);
    if (running && alive) frame = window.requestAnimationFrame(draw);
    else window.cancelAnimationFrame(frame);
  });

  resize();
  observer.observe(canvas);
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  frame = window.requestAnimationFrame(draw);

  return () => {
    alive = false;
    running = false;
    window.cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
  };
}
