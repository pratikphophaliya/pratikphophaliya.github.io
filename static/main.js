// Drifting background dots
(() => {
  const canvas = document.getElementById('dots');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['125, 211, 224', '147, 170, 240', '140, 214, 180', '196, 170, 240'];
  let dots = [];
  let frame = 0;

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(40, Math.round((innerWidth * innerHeight) / 32000));
    while (dots.length < count) {
      dots.push({
        x: Math.random(), y: Math.random(), r: 2 + Math.random() * 3,
        vx: (Math.random() - 0.5) * 0.00025, vy: (Math.random() - 0.5) * 0.00025,
        color: colors[dots.length % colors.length],
      });
    }
    dots.length = count;
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const d of dots) {
      for (const [scale, alpha] of [[2.2, 0.18], [1, 0.6]]) {
        ctx.fillStyle = `rgba(${d.color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x * innerWidth, d.y * innerHeight, d.r * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function tick() {
    for (const d of dots) {
      d.x = (d.x + d.vx + 1) % 1;
      d.y = (d.y + d.vy + 1) % 1;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function start() {
    cancelAnimationFrame(frame);
    if (still.matches) draw();
    else frame = requestAnimationFrame(tick);
  }

  addEventListener('resize', resize);
  still.addEventListener('change', start);
  resize();
  start();
})();

// Click a blog image to open it, then scroll, pinch, double-click or use the buttons to zoom
(() => {
  const images = [...document.querySelectorAll('.post .prose img')].filter((img) => !img.closest('a'));
  if (!images.length) return;

  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Image viewer');
  viewer.innerHTML = `
    <div class="viewer-stage"><img alt="" draggable="false"></div>
    <div class="viewer-bar">
      <button type="button" data-zoom="out" aria-label="Zoom out">&minus;</button>
      <button type="button" data-zoom="in" aria-label="Zoom in">+</button>
      <button type="button" data-close>Close</button>
    </div>`;
  document.body.append(viewer);

  const stage = viewer.querySelector('.viewer-stage');
  const picture = stage.querySelector('img');
  const pointers = new Map();
  const MAX = 8;
  let scale = 1;
  let x = 0;
  let y = 0;
  let moved = false;
  let opener;

  function apply() {
    // Keep the image from being dragged out of sight
    const limitX = Math.max(0, (picture.offsetWidth * scale - stage.clientWidth) / 2);
    const limitY = Math.max(0, (picture.offsetHeight * scale - stage.clientHeight) / 2);
    x = Math.min(limitX, Math.max(-limitX, x));
    y = Math.min(limitY, Math.max(-limitY, y));
    picture.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    stage.classList.toggle('zoomed', scale > 1);
  }

  // Zoom while keeping the point under the cursor in place
  function zoomTo(next, clientX = innerWidth / 2, clientY = innerHeight / 2) {
    next = Math.min(MAX, Math.max(1, next));
    const cx = clientX - innerWidth / 2;
    const cy = clientY - innerHeight / 2;
    x = cx - ((cx - x) * next) / scale;
    y = cy - ((cy - y) * next) / scale;
    scale = next;
    apply();
  }

  function open(img) {
    opener = img;
    picture.src = img.currentSrc || img.src;
    picture.alt = img.alt;
    scale = 1;
    x = y = 0;
    pointers.clear();
    viewer.showModal();
    apply();
  }

  for (const img of images) {
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Open image: ${img.alt || 'no description'}`);
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(img);
      }
    });
  }

  viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-zoom="in"]').addEventListener('click', () => zoomTo(scale * 1.5));
  viewer.querySelector('[data-zoom="out"]').addEventListener('click', () => zoomTo(scale / 1.5));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') zoomTo(scale * 1.5);
    if (e.key === '-') zoomTo(scale / 1.5);
    if (e.key === '0') zoomTo(1);
  });

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomTo(scale * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
  }, { passive: false });
  stage.addEventListener('dblclick', (e) => zoomTo(scale > 1 ? 1 : 2.5, e.clientX, e.clientY));
  stage.addEventListener('click', (e) => {
    if (e.target === stage && !moved) viewer.close();
  });

  const spread = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);

  stage.addEventListener('pointerdown', (e) => {
    if (!pointers.size) moved = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  // On window, so a drag keeps working when the cursor leaves the image
  addEventListener('pointermove', (e) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const before = [...pointers.values()];
    const now = { x: e.clientX, y: e.clientY };
    if (Math.hypot(now.x - last.x, now.y - last.y) > 2) moved = true;
    pointers.set(e.pointerId, now);
    const after = [...pointers.values()];
    x += (now.x - last.x) / after.length;
    y += (now.y - last.y) / after.length;
    if (after.length === 2) {
      zoomTo((scale * spread(after)) / (spread(before) || 1), (after[0].x + after[1].x) / 2, (after[0].y + after[1].y) / 2);
    } else {
      apply();
    }
    stage.classList.toggle('dragging', scale > 1);
  });
  for (const type of ['pointerup', 'pointercancel']) {
    addEventListener(type, (e) => {
      pointers.delete(e.pointerId);
      if (!pointers.size) stage.classList.remove('dragging');
    });
  }
  addEventListener('resize', () => viewer.open && apply());
})();
