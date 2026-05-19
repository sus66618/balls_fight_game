/**
 * Entry point — wires up the canvas, game loop, and resize handling.
 */
(function () {
  const canvas = document.getElementById('arena');
  const ctx = canvas.getContext('2d');

  // ── Sizing ──────────────────────────────────────────
  function computeArenaSize() {
    const max = Math.min(window.innerWidth, window.innerHeight) * CONFIG.arena.viewportRatio;
    return Math.min(Math.floor(max), CONFIG.arena.maxSize);
  }

  function resize() {
    const size = computeArenaSize();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return size;
  }

  let arenaSize = resize();
  Game.init(arenaSize);
  Game.state = 'playing';

  window.addEventListener('resize', () => {
    const newSize = resize();
    if (newSize !== arenaSize) {
      arenaSize = newSize;
      Game.init(arenaSize);
      Game.state = 'playing';
    }
  });

  // ── Restart on click/tap ────────────────────────────
  canvas.addEventListener('click', () => {
    if (Game.state === 'gameOver') Game.reset();
  });
  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (Game.state === 'gameOver') Game.reset();
  });

  // ── Main loop ───────────────────────────────────────
  function loop(now) {
    Game.update(now);

    // Render
    Renderer.drawBackground(ctx, arenaSize);
    Renderer.drawSkillCones(ctx, Game.balls, now);
    for (const ball of Object.values(Game.balls)) {
      Renderer.drawBall(ctx, ball, now);
    }
    if (Game.state === 'gameOver') {
      Renderer.drawGameOver(ctx, arenaSize, Game.getWinner());
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
