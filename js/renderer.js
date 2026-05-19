/**
 * Canvas renderer — draws arena, balls, HUD overlays, and skill cones.
 */
const Renderer = {

  /* ── Background ─────────────────────────────────── */

  drawBackground(ctx, arenaSize) {
    const v = CONFIG.visual;
    ctx.fillStyle = v.arenaBg;
    ctx.fillRect(0, 0, arenaSize, arenaSize);
    ctx.strokeStyle = v.arenaBorder;
    ctx.lineWidth = v.arenaBorderWidth;
    ctx.strokeRect(0, 0, arenaSize, arenaSize);
  },

  /* ── Balls ──────────────────────────────────────── */

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {Ball} ball
   * @param {number} now  performance.now()
   */
  drawBall(ctx, ball, now) {
    const pos = ball.body.position;
    const r = ball.radius;
    const invuln = ball.isInvulnerable(now);

    // Shake (brief, 300 ms after hit)
    let sx = 0, sy = 0;
    const sinceHit = now - ball.lastDamageTime;
    if (sinceHit < 300) {
      const intensity = (1 - sinceHit / 300) * 4;
      sx = (Math.random() - 0.5) * intensity * 2;
      sy = (Math.random() - 0.5) * intensity * 2;
    }

    const color = invuln
      ? '#ffffff'
      : ball.id === 'red' ? CONFIG.visual.ballRed : CONFIG.visual.ballBlue;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pos.x + sx, pos.y + sy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = invuln ? '#ffffffaa' : '#ffffff33';
    ctx.lineWidth = invuln ? 3 : 2;
    ctx.stroke();

    // HP
    ctx.fillStyle = CONFIG.visual.hpColor;
    ctx.font = CONFIG.visual.hpFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(ball.hp.toString(), pos.x + sx, pos.y + sy - r - 4);
  },

  /* ── Skill cones ────────────────────────────────── */

  /**
   * Iterate every ball's skills and draw cones for non-rest phases.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object<string,Ball>} balls
   * @param {number} now
   */
  drawSkillCones(ctx, balls, now) {
    for (const ball of Object.values(balls)) {
      if (ball.isDead()) continue;
      for (const skill of ball.skills) {
        const phase = skill.getPhase(now);
        if (phase === 'rest') continue;
        this._drawSkillCone(ctx, ball, skill, phase, skill.getPhaseProgress(now), now);
      }
    }
  },

  /** @private */
  _drawSkillCone(ctx, ball, skill, phase, progress, now) {
    const pos = ball.body.position;
    const vx = ball.body.velocity.x;
    const vy = ball.body.velocity.y;
    const speed = Math.sqrt(vx * vx + vy * vy);
    const dirX = speed < 0.1 ? 1 : vx / speed;
    const dirY = speed < 0.1 ? 0 : vy / speed;
    const baseAngle = Math.atan2(dirY, dirX);
    const half = (CONFIG.frontalAOE.halfAngle * Math.PI) / 180;
    const range = CONFIG.frontalAOE.range;
    const maxAlpha = CONFIG.visual.coneMaxAlpha;

    let alpha;
    if (phase === 'charge') {
      // Gradual fade-in from 0 → maxAlpha
      alpha = progress * maxAlpha;
    } else {
      // Attack — blink: smooth oscillation ~4 Hz
      alpha = maxAlpha * (0.5 + 0.5 * Math.cos(now * 0.03));
    }

    ctx.fillStyle = `rgba(255, 100, 50, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.arc(pos.x, pos.y, range, baseAngle - half, baseAngle + half);
    ctx.closePath();
    ctx.fill();
  },

  /* ── Game-over overlay ──────────────────────────── */

  drawGameOver(ctx, arenaSize, winnerId) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, arenaSize, arenaSize);

    const cx = arenaSize / 2;
    const cy = arenaSize / 2;
    const label = winnerId === 'red' ? 'Red Wins!' : 'Blue Wins!';
    const color = winnerId === 'red' ? CONFIG.visual.ballRed : CONFIG.visual.ballBlue;

    ctx.fillStyle = color;
    ctx.font = 'bold 36px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy - 20);

    ctx.fillStyle = '#cccccc';
    ctx.font = '18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Click or tap to restart', cx, cy + 28);
  },
};
