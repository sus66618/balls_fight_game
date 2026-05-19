/**
 * Frontal cone AOE — three-phase cycle: charge (fade-in) → attack (blink) → rest.
 */
class FrontalAOE extends Skill {
  constructor(cfg) {
    super(cfg);
    this.range = cfg.range;
    this.halfAngleRad = (cfg.halfAngle * Math.PI) / 180;
  }

  /** @override */
  checkHit(owner, target) {
    const ob = owner.body;
    const tb = target.body;

    // Direction from velocity (default (1,0) when stationary)
    const vx = ob.velocity.x;
    const vy = ob.velocity.y;
    const speed = Math.sqrt(vx * vx + vy * vy);
    const dx = speed < 0.1 ? 1 : vx / speed;
    const dy = speed < 0.1 ? 0 : vy / speed;

    const tox = tb.position.x - ob.position.x;
    const toy = tb.position.y - ob.position.y;
    const dist = Math.sqrt(tox * tox + toy * toy);
    if (dist > this.range) return false;

    const dot = (tox * dx + toy * dy) / dist;
    const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
    return angle <= this.halfAngleRad;
  }
}
