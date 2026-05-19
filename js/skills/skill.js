/**
 * Base skill — three-phase cycle:  charge → attack → rest → charge …
 *
 * Subclass and override `checkHit(owner, target)` to define the hit-test
 * shape.  The base class owns the phase state machine and damage gating.
 */
class Skill {
  /**
   * @param {Object} cfg
   * @param {number} cfg.chargeDuration  ms — cone fades in
   * @param {number} cfg.attackDuration  ms — cone blinks, can damage
   * @param {number} cfg.restDuration    ms — nothing visible
   * @param {number} cfg.damage          HP per successful attack phase
   */
  constructor(cfg) {
    this.chargeDuration = cfg.chargeDuration;
    this.attackDuration = cfg.attackDuration;
    this.restDuration   = cfg.restDuration;
    this.damage         = cfg.damage;
    this._cycleStart    = performance.now();
    this._lastDamageCycle = -1;
  }

  get totalCycle() {
    return this.chargeDuration + this.attackDuration + this.restDuration;
  }

  /**
   * @param {number} now  performance.now()
   * @returns {'charge'|'attack'|'rest'}
   */
  getPhase(now) {
    const elapsed = (now - this._cycleStart) % this.totalCycle;
    if (elapsed < this.chargeDuration) return 'charge';
    if (elapsed < this.chargeDuration + this.attackDuration) return 'attack';
    return 'rest';
  }

  /**
   * Progress within the current phase (0 … 1).
   * @param {number} now
   * @returns {number}
   */
  getPhaseProgress(now) {
    const elapsed = (now - this._cycleStart) % this.totalCycle;
         if (elapsed < this.chargeDuration) return elapsed / this.chargeDuration;
    else if (elapsed < this.chargeDuration + this.attackDuration)
      return (elapsed - this.chargeDuration) / this.attackDuration;
    else
      return (elapsed - this.chargeDuration - this.attackDuration) / this.restDuration;
  }

  /** Integer cycle counter — increments each time we pass through rest. */
  _currentCycle(now) {
    return Math.floor((now - this._cycleStart) / this.totalCycle);
  }

  /**
   * Try to deal damage.  Succeeds at most once per attack phase.
   * @param {Ball}   owner
   * @param {Ball}   target
   * @param {number} now
   * @returns {boolean}  true if damage was just dealt
   */
  tryDamage(owner, target, now) {
    if (this.getPhase(now) !== 'attack') return false;
    const cycle = this._currentCycle(now);
    if (cycle === this._lastDamageCycle) return false;   // already hit this attack
    if (!this.checkHit(owner, target)) return false;
    this._lastDamageCycle = cycle;
    return true;
  }

  /** Override in subclasses. */
  checkHit(owner, target) {
    return false;
  }
}
