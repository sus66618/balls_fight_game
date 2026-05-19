/**
 * Ball entity — thin wrapper that couples a Matter.js body with game state
 * (HP, skills).  Owns zero rendering logic.
 */
class Ball {
  /**
   * @param {string}  id      Unique identifier (e.g. "red", "blue")
   * @param {number}  x       Initial world-x
   * @param {number}  y       Initial world-y
   * @param {number}  vx      Initial velocity-x (px/s)
   * @param {number}  vy      Initial velocity-y (px/s)
   * @param {number}  radius  Circle radius
   * @param {number}  maxHp   Starting HP
   */
  constructor(id, x, y, vx, vy, radius, maxHp) {
    this.id = id;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.radius = radius;
    this.skills = [];          // Skill[]

    // Create Matter.js body
    const body = Matter.Bodies.circle(x, y, radius, CONFIG.physics.ballBody);
    Matter.Body.setVelocity(body, { x: vx, y: vy });
    this.body = body;
    // Tag for collision identification
    body.label = id;
    body.ballRef = this;

    /** Timestamp of last damage taken (for shake effect). */
    this.lastDamageTime = -Infinity;
    /** Until this timestamp the ball is invulnerable and drawn white. */
    this.invulnerableUntil = -Infinity;
  }

  isDead() {
    return this.hp <= 0;
  }

  isInvulnerable(now) {
    return now < this.invulnerableUntil;
  }

  takeDamage(amount, now) {
    this.hp = Math.max(0, this.hp - amount);
    this.lastDamageTime = now;
    this.invulnerableUntil = now + 1000;   // 1 s white + invulnerable
  }

  addSkill(skill) {
    this.skills.push(skill);
  }

  resetHp() {
    this.hp = this.maxHp;
    this.lastDamageTime = -Infinity;
    this.invulnerableUntil = -Infinity;
  }
}
