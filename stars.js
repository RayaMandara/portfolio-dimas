(() => {
  const canvas = document.querySelector('#stars');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = {x: 0, y: 0, active: false};
  let width, height, stars, frame, last = 0, time = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.min(160, Math.max(40, Math.round(width * height / 11500)));
    stars = Array.from({length: count}, () => ({
      x: Math.random() * width, y: Math.random() * height,
      size: .55 + Math.random() * 1.25, phase: Math.random() * Math.PI * 2,
      offsetX: 0, offsetY: 0
    }));
    restart();
  }

  function draw(now) {
    const dt = Math.min((now - last) / 1000, .05);
    last = now;
    time += dt;
    const follow = 1 - Math.exp(-6 * dt);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ctx.strokeStyle = '#e4eaff';
    for (const star of stars) {
      const {size, phase} = star;
      const x = star.x + 15 * Math.cos(phase + time * .26);
      const y = star.y + 20 * Math.sin(phase + time * .19);
      const dx = pointer.x - x, dy = pointer.y - y;
      const near = pointer.active && !reduced.matches ? Math.max(0, 1 - Math.hypot(dx,dy) / 250) : 0;
      star.offsetX += (dx * near * .78 - star.offsetX) * follow;
      star.offsetY += (dy * near * .78 - star.offsetY) * follow;
      star.px = x + star.offsetX;
      star.py = y + star.offsetY;
      star.light = .32 + .14 * Math.sin(time * 1.4 + phase) + near * .48;
    }

    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j];
        const distance2 = (a.px - b.px) ** 2 + (a.py - b.py) ** 2;
        if (distance2 > 120 ** 2) continue;
        ctx.globalAlpha = .24 * (1 - distance2 / 120 ** 2) * Math.min(a.light,b.light);
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.stroke();
      }
      for (const radius of [3, 1]) {
        ctx.globalAlpha = radius === 1 ? a.light : a.light * .13;
        ctx.beginPath();
        ctx.arc(a.px, a.py, a.size * radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function restart() {
    cancelAnimationFrame(frame);
    last = performance.now();
    draw(last);
  }
  window.addEventListener('pointermove', event => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }, {passive:true});
  function release() { pointer.active = false; }
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('pointerup', e => { if (e.pointerType === 'touch') release(); });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', restart);
  reduced.addEventListener('change', restart);
  resize();
})();
