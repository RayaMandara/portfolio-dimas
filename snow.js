(() => {
  const canvas = document.querySelector('#snow');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const random = (min, max) => min + Math.random() * (max - min);
  let width, height, flakes, previous, frame;

  // Six arms with forked tips, drawn once and reused at different scales.
  const crystal = new Path2D();
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const x = Math.cos(angle), y = Math.sin(angle);
    crystal.moveTo(0, 0);
    crystal.lineTo(x, y);
    for (const side of [-1, 1]) {
      crystal.moveTo(.52 * x, .52 * y);
      crystal.lineTo(.78 * x - side * .26 * y, .78 * y + side * .26 * x);
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.strokeStyle = '#e6f4ff';
    ctx.lineCap = 'round';
    const count = Math.min(135, Math.max(30, Math.round(width * height / 13500)));
    flakes = Array.from({length: count}, () => {
      const depth = Math.random();
      return {
        x: random(0, width), y: random(-12, height),
        radius: 4 + depth * 7, opacity: .2 + depth * .48,
        speed: random(19, 34) + depth * 28,
        phase: random(0, 2 * Math.PI), sway: random(.45, 1),
        rotation: 0, spin: random(-.65, .65)
      };
    });
    restart();
  }

  function draw(now) {
    const dt = Math.min(.05, (now - previous) / 1000);
    previous = now;
    ctx.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      flake.y += flake.speed * dt;
      if (flake.y > height + flake.radius) {
        flake.y = -flake.radius;
        flake.x = random(0, width);
      }
      flake.phase += dt * flake.sway;
      flake.rotation += dt * flake.spin;
      ctx.save();
      ctx.translate(flake.x + 21 * Math.sin(flake.phase), flake.y);
      ctx.rotate(flake.rotation);
      ctx.scale(flake.radius, flake.radius);
      ctx.globalAlpha = flake.opacity;
      ctx.lineWidth = .08 + .65 / flake.radius;
      ctx.stroke(crystal);
      ctx.restore();
    }
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function restart() {
    cancelAnimationFrame(frame);
    previous = performance.now();
    draw(previous);
  }
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', restart);
  reduced.addEventListener('change', restart);
  resize();
})();
