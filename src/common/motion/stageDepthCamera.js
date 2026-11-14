import { scrollTelemetry } from "./scrollVelocityStore";

/**
 * Real-Time 60fps GPU-Only 3D Z-Depth Camera Rig ("Visit A -> B" & "B -> A"):
 * - Couples layout element zoom/perspective directly to depth travel progress (u - i)
 *   and real-time scroll depth velocity (smoothedVelocity).
 * - Guarantees zero overlap in BOTH forward and reverse scroll directions:
 *   any departing (old) scene fades cleanly to opacity = 0 before |u - i| = 0.39 (< 0.5s),
 *   strictly BEFORE the incoming (new) scene enters at |u - next| <= 0.45.
 * - Arriving scenes keep parent opacity untouched ("") so 3D preserve-3d cards never flatten.
 */
export function createStageDepthCamera(scenes, reducedMotion) {
  if (!scenes?.length || reducedMotion) {
    return {
      syncImmediate() {},
      tick() {},
      dispose() {},
    };
  }

  const initIdx = Math.round(scrollTelemetry.sceneFloat || 0);
  const rigs = scenes.map((sec, idx) => {
    const isSpiralScene = idx === 3;
    const shells = isSpiralScene
      ? Array.from(sec.querySelectorAll(".trionn-stage-shell"))
      : [sec];
    const decks = Array.from(
      sec.querySelectorAll(".fx-card-stage, .ai-stack-pills, .hero-cta-row")
    );
    return {
      sec,
      idx,
      isSpiralScene,
      shells,
      decks,
      settled: false,
      arrivedCenter: idx === initIdx,
      minAbsDist: idx === initIdx ? 0 : 1,
    };
  });

  let camU = scrollTelemetry.sceneFloat || 0;
  let velFiltered = 0;
  let lastNow = performance.now();

  const applyRig = (rig, uNow, rawU, speedMag, speedSigned) => {
    const { sec, idx, isSpiralScene, shells, decks } = rig;
    const exactDist = Math.abs(rawU - idx);

    if (exactDist > 0.48) {
      rig.arrivedCenter = false;
      rig.minAbsDist = 1;
    } else {
      if (exactDist < rig.minAbsDist) {
        rig.minAbsDist = exactDist;
      }
      if (exactDist <= 0.08 || exactDist > rig.minAbsDist + 0.03) {
        rig.arrivedCenter = true;
      }
    }

    const isDeparting =
      (rig.arrivedCenter && exactDist > 0.04) ||
      sec.dataset.stageState === "exiting";
    const depFlag = isDeparting ? "1" : "0";
    if (sec.dataset.stageDeparting !== depFlag) {
      sec.dataset.stageDeparting = depFlag;
    }

    if (sec.style.visibility === "hidden" && exactDist > 0.52) {
      return;
    }

    const rel = uNow - idx;
    const absRel = Math.abs(rel);
    const inspectOpen = isSpiralScene ? scrollTelemetry.inspectOpenProgress || 0 : 0;

    if (absRel < 0.0025 && exactDist < 0.02 && speedMag < 0.006 && inspectOpen < 0.001) {
      if (!rig.settled) {
        rig.settled = true;
        const settledPtr = isSpiralScene
          ? ""
          : sec.dataset.stageState === "entered"
          ? "auto"
          : "none";
        for (let i = 0; i < shells.length; i++) {
          shells[i].style.transform = "";
          shells[i].style.opacity = "";
          shells[i].style.pointerEvents = settledPtr;
        }
        for (let j = 0; j < decks.length; j++) {
          decks[j].style.transform = "";
        }
      }
      return;
    }
    rig.settled = false;

    const nearCenter = 1 - Math.min(1, absRel * 2.4);
    const velPulse = speedSigned * 0.07 * nearCenter;

    let depthScale = 1;
    let yDepth = 0;
    let zDepth = 0;

    if (rel < 0) {
      const t = Math.min(1, absRel / 0.48);
      const easeT = t * (0.72 + 0.28 * t);
      const shrinkSpan = 0.44 + speedMag * 0.14;
      depthScale = Math.max(0.48, 1 - easeT * shrinkSpan + velPulse);
      yDepth = easeT * (30 + speedMag * 16);
      zDepth = -easeT * (380 + speedMag * 150);
    } else {
      const t = Math.min(1, rel / 0.48);
      const expand = (t * 0.46 + t * t * 0.26) * (1 + speedMag * 0.36);
      depthScale = 1 + expand + velPulse;
      yDepth = -t * (26 + speedMag * 14);
      zDepth = t * (260 + speedMag * 130);
    }

    let outAlphaCss = "";
    if (isDeparting) {
      const fade = Math.max(0, Math.min(1, 1 - (exactDist - 0.04) / 0.35));
      outAlphaCss = fade.toFixed(3);
    }

    let shellTransform = `translate3d(0px, ${yDepth.toFixed(1)}px, ${zDepth.toFixed(
      1
    )}px) scale(${depthScale.toFixed(4)})`;
    const isEntered = sec.dataset.stageState === "entered";
    const defaultPtr = isSpiralScene ? "" : isEntered ? "auto" : "none";
    let shellPtrEvents =
      !isEntered || (outAlphaCss !== "" && Number(outAlphaCss) < 0.25)
        ? "none"
        : defaultPtr;

    if (inspectOpen >= 0.001) {
      const yaw = scrollTelemetry.inspectYaw || 0;
      const sinY = Math.sin(yaw);
      const frontAlpha = Math.max(0, Math.cos(yaw));
      const panVw = -sinY * 52;
      const rotY = sinY * 34;
      const zOrb = zDepth - (1 - frontAlpha) * 160;
      shellTransform = `perspective(1200px) translate3d(${panVw.toFixed(
        2
      )}vw, ${yDepth.toFixed(1)}px, ${zOrb.toFixed(1)}px) rotateY(${rotY.toFixed(
        2
      )}deg) scale(${depthScale.toFixed(4)})`;
      const baseAlpha = outAlphaCss !== "" ? Number(outAlphaCss) : 1;
      outAlphaCss = (baseAlpha * frontAlpha).toFixed(3);
      if (frontAlpha < 0.45) shellPtrEvents = "none";
    }

    for (let i = 0; i < shells.length; i++) {
      shells[i].style.transform = shellTransform;
      if (shells[i].style.opacity !== outAlphaCss) {
        shells[i].style.opacity = outAlphaCss;
      }
      if (shells[i].style.pointerEvents !== shellPtrEvents) {
        shells[i].style.pointerEvents = shellPtrEvents;
      }
    }

    const deckDelta = rel * (0.14 + speedMag * 0.09) + velPulse * 0.45;
    const deckScale = Math.max(0.84, Math.min(1.24, 1 + deckDelta));
    const deckY = (-rel * (14 + speedMag * 10)).toFixed(1);
    const deckTransform = `translate3d(0px, ${deckY}px, 0px) scale(${deckScale.toFixed(
      4
    )})`;

    for (let j = 0; j < decks.length; j++) {
      decks[j].style.transform = deckTransform;
    }
  };

  const syncImmediate = (uInit) => {
    camU = uInit;
    velFiltered = 0;
    const startOwner = Math.round(uInit);
    for (let i = 0; i < rigs.length; i++) {
      rigs[i].arrivedCenter = i === startOwner;
      rigs[i].minAbsDist = i === startOwner ? Math.abs(uInit - i) : 1;
      applyRig(rigs[i], camU, uInit, 0, 0);
    }
  };

  const tick = () => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;

    const targetU = scrollTelemetry.sceneFloat || 0;
    const rawVel = scrollTelemetry.smoothedVelocity || 0;

    camU += (targetU - camU) * Math.min(1, dt * 24);
    velFiltered += (rawVel - velFiltered) * Math.min(1, dt * 14);

    const speedMag = Math.min(1, Math.abs(velFiltered) * 0.045);
    const speedSigned = Math.max(-1, Math.min(1, velFiltered * 0.045));

    for (let i = 0; i < rigs.length; i++) {
      applyRig(rigs[i], camU, targetU, speedMag, speedSigned);
    }
  };

  const dispose = () => {
    rigs.forEach(({ sec, shells, decks }) => {
      sec.style.transform = "";
      sec.style.opacity = "";
      sec.style.pointerEvents = "";
      shells.forEach((el) => {
        el.style.transform = "";
        el.style.opacity = "";
        el.style.pointerEvents = "";
      });
      decks.forEach((el) => {
        el.style.transform = "";
      });
    });
  };

  return { syncImmediate, tick, dispose };
}
