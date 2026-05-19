/**
 * Game state & physics world manager.
 *
 * Coordinates Matter.js engine stepping with ball / skill logic.
 * Exposes a simple lifecycle:  init() → update() → render() … → reset().
 */
const Game = {
  engine: null,
  balls: {},           // { red: Ball, blue: Ball }
  arenaSize: 0,
  state: 'idle',       // idle | playing | gameOver

  /**
   * Initialise the physics world and create the two balls.
   * Call once at startup and whenever the canvas resizes.
   * @param {number} arenaSize  Edge length of the square arena
   */
  init(arenaSize) {
    this.arenaSize = arenaSize;
    this.state = 'idle';

    // ── Engine ───────────────────────────────────────
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: 0 },
    });

    // ── Walls (static, placed just outside visible area) ──
    const t = CONFIG.physics.wallThickness; // shorthand
    const s = arenaSize;
    const wallOpts = { isStatic: true, restitution: 1, friction: 0 };
    const walls = [
      Matter.Bodies.rectangle(s / 2, -t / 2, s + t * 2, t, wallOpts),    // top
      Matter.Bodies.rectangle(s / 2, s + t / 2, s + t * 2, t, wallOpts), // bottom
      Matter.Bodies.rectangle(-t / 2, s / 2, t, s + t * 2, wallOpts),    // left
      Matter.Bodies.rectangle(s + t / 2, s / 2, t, s + t * 2, wallOpts), // right
    ];
    Matter.Composite.add(this.engine.world, walls);

    // ── Balls ────────────────────────────────────────
    this._spawnBalls();

    // ── Collision events ─────────────────────────────
    Matter.Events.on(this.engine, 'collisionStart', (evt) => {
      for (const pair of evt.pairs) {
        const a = pair.bodyA.ballRef;
        const b = pair.bodyB.ballRef;
        if (a && b) {
          this._onBallCollision(a, b);
        } else if (a || b) {
          this._onWallCollision(a || b);
        }
      }
    });
  },

  /** Create both balls at random non-overlapping positions. */
  _spawnBalls() {
    const r = CONFIG.ball.radius;
    const s = this.arenaSize;
    const margin = r + 15;
    const minDist = r * 3;
    const speed = CONFIG.ball.startSpeed;

    let x1, y1, x2, y2;
    do {
      x1 = margin + Math.random() * (s - margin * 2);
      y1 = margin + Math.random() * (s - margin * 2);
      x2 = margin + Math.random() * (s - margin * 2);
      y2 = margin + Math.random() * (s - margin * 2);
    } while (Math.hypot(x2 - x1, y2 - y1) < minDist);

    const angle1 = Math.random() * Math.PI * 2;
    const angle2 = Math.random() * Math.PI * 2;

    const red = new Ball('red', x1, y1,
      Math.cos(angle1) * speed, Math.sin(angle1) * speed,
      r, CONFIG.ball.maxHp);
    const blue = new Ball('blue', x2, y2,
      Math.cos(angle2) * speed, Math.sin(angle2) * speed,
      r, CONFIG.ball.maxHp);

    // Attach skills
    red.addSkill(new FrontalAOE(CONFIG.frontalAOE));
    blue.addSkill(new FrontalAOE(CONFIG.frontalAOE));

    // Register with engine
    Matter.Composite.add(this.engine.world, [red.body, blue.body]);

    this.balls = { red, blue };
  },

  _onBallCollision(a, b) {
    // No direct damage on contact — only skills deal damage.
  },

  /**
   * When a ball skims nearly parallel to a wall it can get stuck in 1D
   * oscillation.  Add a tiny perpendicular nudge to break out of the rut.
   */
  _onWallCollision(ball) {
    const vx = ball.body.velocity.x;
    const vy = ball.body.velocity.y;
    const speed = Math.sqrt(vx * vx + vy * vy);
    if (speed < 0.1) return;

    const absVx = Math.abs(vx);
    const absVy = Math.abs(vy);
    if (absVx < speed * 0.05 || absVy < speed * 0.05) {
      const perpX = -vy / speed;
      const perpY = vx / speed;
      const nudge = (Math.random() - 0.5) * speed * 0.2;
      Matter.Body.setVelocity(ball.body, {
        x: vx + perpX * nudge,
        y: vy + perpY * nudge,
      });
    }
  },

  /**
   * Advance the simulation by one frame.
   * @param {number} now  performance.now() value
   */
  update(now) {
    if (this.state === 'gameOver') return;

    Matter.Engine.update(this.engine, CONFIG.physics.timestep);

    // Skill damage — at most one hit per attack-phase per skill
    for (const ball of Object.values(this.balls)) {
      if (ball.isDead()) continue;
      const enemy = ball.id === 'red' ? this.balls.blue : this.balls.red;
      if (!enemy || enemy.isDead()) continue;

      for (const skill of ball.skills) {
        if (!enemy.isInvulnerable(now) && skill.tryDamage(ball, enemy, now)) {
          enemy.takeDamage(skill.damage, now);
        }
      }
    }

    // Check win
    if (this.balls.red.isDead() || this.balls.blue.isDead()) {
      this.state = 'gameOver';
    }
  },

  /** Reset for a new round. */
  reset() {
    // Remove old bodies
    for (const ball of Object.values(this.balls)) {
      Matter.Composite.remove(this.engine.world, ball.body);
    }
    Matter.Events.off(this.engine, 'collisionStart');
    Matter.Engine.clear(this.engine);
    this.init(this.arenaSize);
    this.state = 'playing';
  },

  getWinner() {
    if (this.state !== 'gameOver') return null;
    if (this.balls.red.isDead()) return 'blue';
    if (this.balls.blue.isDead()) return 'red';
    return null;
  },
};
