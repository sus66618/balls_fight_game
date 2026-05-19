/**
 * Central configuration — tweak any value here to tune the game.
 * All magic numbers should live in this file.
 */
const CONFIG = {
  // ── Arena ──────────────────────────────────────────
  arena: {
    /** Maximum arena edge in px (canvas is square, capped by viewport) */
    maxSize: 600,
    /** Fraction of viewport min dimension to use */
    viewportRatio: 0.85,
  },

  // ── Physics ────────────────────────────────────────
  physics: {
    /** Wall thickness (px) — thick enough to prevent tunnelling */
    wallThickness: 60,
    /** Matter.js engine timestep in ms (≈60 fps) */
    timestep: 1000 / 60,
    /** Ball-body options shared by all balls */
    ballBody: {
      restitution: 1,       // perfectly elastic bounces
      friction: 0,
      frictionAir: 0,       // no air drag — balls keep speed forever
      density: 0.001,
    },
  },

  // ── Ball defaults ──────────────────────────────────
  ball: {
    radius: 20,
    maxHp: 10,
    /** Initial speed magnitude (px / s) */
    startSpeed: 8,
  },

  // ── Frontal AOE skill ──────────────────────────────
  frontalAOE: {
    chargeDuration: 3000,   // ms — cone gradually appears
    attackDuration: 1500,   // ms — cone blinks, damage window
    restDuration:   2000,   // ms — nothing visible
    damage: 3,
    range: 300,
    halfAngle: 60,          // degrees — half angle
  },

  // ── Visual ─────────────────────────────────────────
  visual: {
    hpFont: 'bold 14px "Segoe UI", Arial, sans-serif',
    hpColor: '#ff3333',
    arenaBg: '#1a1a2e',
    arenaBorder: '#444466',
    arenaBorderWidth: 3,
    coneMaxAlpha: 0.45,
    ballRed: '#e63946',
    ballBlue: '#457b9d',
  },
};
