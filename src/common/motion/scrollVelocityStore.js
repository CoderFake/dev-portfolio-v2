// Lightweight mutable telemetry shared across Lenis, StageDirector, WebGL PostFX & HUD
export const scrollTelemetry = {
  velocity: 0,
  smoothedVelocity: 0,
  direction: 1,
  progress: 0,
  sceneFloat: 0,
  transitionWave: 0,
  cutFlash: 0,
  targetScene: 0,
  isProgrammatic: false,
  inspectYaw: 0,
  inspectSpinVel: 0,
  inspectOpenProgress: 0,
  inspectActive: false,
};
