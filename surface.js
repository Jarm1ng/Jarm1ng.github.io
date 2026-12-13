// A twisted torus, sampled once in 3D. Reproject only while the visitor turns it.
(() => {
  const canvas = document.getElementById('surface');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const figure = canvas.parentElement;
  const resetButton = figure.querySelector('.reset');
  const hint = figure.querySelector('.hint');
  const { sin, cos, PI } = Math;
  const columns = 360;
  const rows = 132;
  const vertices = new Float32Array(columns * rows * 3);
  const screen = new Float32Array(columns * rows * 2);

  // The elliptical cross section makes three half turns along the loop.
  for (let i = 0; i < columns; i++) {
    const u = 2 * PI * i / columns;
    const twist = u * 1.5 + .48;
    for (let j = 0; j < rows; j++) {
      const v = 2 * PI * j / rows;
      const a = .70 * cos(v);
      const b = .22 * sin(v);
      const r = 1 + a * cos(twist) - b * sin(twist) + .10 * cos(3 * u + 1);
      const k = (j * columns + i) * 3;
      vertices[k] = r * cos(u);
      vertices[k + 1] = r * sin(u);
      vertices[k + 2] = a * sin(twist) + b * cos(twist) + .35 * sin(2 * u + .65);
    }
  }

  const start = { yaw: -.13, pitch: 1.17 };
  let { yaw, pitch } = start;
  const roll = .37;
  let frame;
  function paint() {
    frame = null;
    const cy = cos(yaw), sy = sin(yaw);
    const cp = cos(pitch), sp = sin(pitch);
    const cr = cos(roll), sr = sin(roll);
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (let k = 0, p = 0; k < vertices.length; k += 3) {
      const x = vertices[k], y = vertices[k + 1], z = vertices[k + 2];
      const u = x * cy + z * sy;
      const v = y * cp - (z * cy - x * sy) * sp;
      const sx = u * cr + v * sr;
      const sy2 = v * cr - u * sr;
      screen[p++] = sx;
      screen[p++] = sy2;
      left = Math.min(left, sx);
      right = Math.max(right, sx);
      top = Math.min(top, sy2);
      bottom = Math.max(bottom, sy2);
    }

    const scale = Math.min(500 / (right - left), 362 / (bottom - top));
    ctx.setTransform(2, 0, 0, 2, 560, 429);
    ctx.clearRect(-280, -215, 560, 441);
    ctx.scale(scale, scale);
    ctx.translate(-(left + right) / 2, -(top + bottom) / 2);
    const ink = ctx.createLinearGradient(left, bottom, right, top);
    ink.addColorStop(0, '#0c1a76');
    ink.addColorStop(.48, '#1645ed');
    ink.addColorStop(1, '#60b9ff');
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = .71 / scale;
    for (let j = 0; j < rows; j++) {
      ctx.globalAlpha = j > 82 ? .36 : .78;
      ctx.beginPath();
      const from = j * columns * 2;
      for (let p = from; p < from + columns * 2; p += 2) {
        ctx.lineTo(screen[p], screen[p + 1]);
      }
      // A half turn swaps opposite sides at the seam.
      const end = ((j + rows / 2) % rows) * columns * 2;
      ctx.lineTo(screen[end], screen[end + 1]);
      ctx.stroke();
      if (j <= 82) continue;
      const size = 1.45 / scale;
      ctx.globalAlpha = .75;
      for (let p = from; p < from + columns * 2; p += 4) {
        ctx.fillRect(screen[p], screen[p + 1], size, size);
      }
    }
  }

  function rotate(dx, dy) {
    yaw += dx;
    pitch += dy;
    if (frame == null) frame = requestAnimationFrame(paint);
    hint.hidden = true;
    resetButton.hidden = false;
  }
  function reset() {
    yaw = start.yaw;
    pitch = start.pitch;
    if (document.activeElement === resetButton) canvas.focus({preventScroll: true});
    resetButton.hidden = true;
    hint.hidden = false;
    paint();
  }

  let drag;
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const sensitivity = 4 / canvas.clientWidth;
    rotate((e.clientX - drag.x) * sensitivity, (drag.y - e.clientY) * sensitivity);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  canvas.addEventListener('keydown', e => {
    const keys = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] };
    if (e.key === 'Home') reset();
    else if (keys[e.key]) rotate(...keys[e.key]);
    else return;
    e.preventDefault();
  });
  resetButton.addEventListener('click', reset);

  paint();
  figure.querySelector('.fallback').hidden = true;
  canvas.hidden = false;
  figure.querySelector('figcaption').hidden = false;
})();
