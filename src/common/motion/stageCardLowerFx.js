import gsap from "gsap";
import { scrollTelemetry } from "./scrollVelocityStore";
import { triggerRadialFireworks } from "./stageCardUpperFx";
import {
  animateCardToSurfboardExit,
  animateSurfboardToCard,
  pulseCoreNexus,
  setSurfboardFlightPose,
} from "../../sections/surfboardMorphPaths";

/**
 * Variant 3 (Scene 04 — Area of Expertise 4 Architectural Pillars):
 * Synchronized Alternating Up/Down Monolith Guillotine Shutter + GPU Boom Badges
 */
export function resetMonolithStage(stage) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  cards.forEach((card, idx) => {
    const isRising = idx % 2 === 0;
    gsap.set(card, {
      autoAlpha: 0,
      x: 0,
      y: isRising ? 36 : -36,
      scale: 0.98,
      clipPath: isRising
        ? "inset(100% 0% 0% 0% round 18px)"
        : "inset(0% 0% 100% 0% round 18px)",
    });
  });
}

export function playMonolithStage(tl, stage, baseTime) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  const badges = Array.from(stage.querySelectorAll(".fx-badge"));

  cards.forEach((card, idx) => {
    const t0 = baseTime + idx * 0.065;
    tl.to(
      card,
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0% round 18px)",
        duration: 0.5,
        ease: "expo.out",
      },
      t0
    );
    tl.set(card, { clipPath: "none" }, t0 + 0.52);
  });

  if (badges.length) {
    triggerRadialFireworks(tl, badges, baseTime + 0.12, 0.016);
  }
}

/**
 * Variant 4 (Scene 05 — Core Convergence -> Radial Square-Frame Hoverboard Shoot-Out):
 * ALL 7 elements in Scene 05 (Heading, Subtitle, Career Dock, Career Card, Vault Topbar,
 * Spotlight Plaque, and 5-Slot Rack) converge at the single Center Core ("Trong Tam") as
 * Square-Framed Hoverboards ("Van Luot Khung Vuong") and shoot radially outward to both sides!
 */
export function resetChronoVaultStage(stage) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  const pills = Array.from(stage.querySelectorAll(".chrono-rail-pill"));
  const slots = Array.from(stage.querySelectorAll(".holo-slot-btn"));
  const nexusParts = stage.querySelectorAll(
    ".nexus-sq-outer, .nexus-sq-inner, .nexus-flare-line"
  );

  if (nexusParts.length) {
    gsap.set(nexusParts, { autoAlpha: 0 });
  }
  cards.forEach((card) => {
    setSurfboardFlightPose(card, card.dataset.surfDir || "left");
  });
  if (pills.length) {
    gsap.set(pills, { autoAlpha: 0, x: 14, skewX: 12 });
  }
  if (slots.length) {
    gsap.set(slots, { autoAlpha: 0, x: -16, skewX: -12 });
  }
}

export function playChronoVaultStage(tl, stage, baseTime) {
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  const pills = Array.from(stage.querySelectorAll(".chrono-rail-pill"));
  const slots = Array.from(stage.querySelectorAll(".holo-slot-btn"));
  const badges = Array.from(stage.querySelectorAll(".fx-badge"));

  pulseCoreNexus(stage, tl, baseTime, false);

  cards.forEach((card, idx) => {
    animateSurfboardToCard(tl, card, {
      outDir: card.dataset.surfDir || "left",
      startTime: baseTime + idx * 0.018,
      compact: false,
    });
  });

  if (pills.length) {
    tl.to(
      pills,
      {
        autoAlpha: 1,
        x: 0,
        skewX: 0,
        duration: 0.36,
        stagger: 0.028,
        ease: "back.out(1.6)",
      },
      baseTime + 0.38
    );
  }

  if (slots.length) {
    tl.to(
      slots,
      {
        autoAlpha: 1,
        x: 0,
        skewX: 0,
        duration: 0.38,
        stagger: 0.03,
        ease: "back.out(1.55)",
      },
      baseTime + 0.4
    );
  }

  if (badges.length) {
    triggerRadialFireworks(tl, badges, baseTime + 0.42, 0.05);
  }
}

export { animateCardToSurfboardExit };

/**
 * Variant 5 (Scene 06 — Contact 3 Cosmic Footer Telemetry Columns):
 * Waits strictly until the Scene 06 camera & hero email transition finishes settling,
 * THEN triggers the staggered 3-column Horizon-Beam Extrude animation (LOCATION -> DIRECT -> ECOSYSTEM)!
 */
export function cleanupHorizonStage(stage) {
  if (!stage) return;
  if (stage._horizonCleanup) {
    stage._horizonCleanup();
    stage._horizonCleanup = null;
  }
  if (stage._horizonTl) {
    stage._horizonTl.kill();
    stage._horizonTl = null;
  }
}

export function resetHorizonStage(stage) {
  cleanupHorizonStage(stage);
  const footerEl = stage?.closest(".usta-footer");
  if (footerEl) {
    gsap.set(footerEl, { borderTopColor: "rgba(255, 255, 255, 0)" });
  }
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  cards.forEach((card) => {
    gsap.set(card, {
      autoAlpha: 0,
      y: -16,
      scaleX: 0.94,
      transformOrigin: "left top",
      clipPath: "inset(0% 0% 100% 0%)",
    });
  });
}

export function playHorizonStage(_tl, sec, stage) {
  cleanupHorizonStage(stage);
  const cards = Array.from(stage.querySelectorAll(".fx-card"));
  if (!cards.length) return;

  const footerEl = stage?.closest(".usta-footer");
  const sceneIdx = Number(sec?.dataset?.sceneIndex ?? 6);
  const startedAt = performance.now();
  let lastU = scrollTelemetry.sceneFloat ?? sceneIdx;

  const onTick = () => {
    if (!sec || sec.dataset.stageState !== "entered") {
      cleanupHorizonStage(stage);
      return;
    }

    const elapsed = (performance.now() - startedAt) / 1000;
    const curU = scrollTelemetry.sceneFloat ?? sceneIdx;
    const dist = Math.abs(curU - sceneIdx);
    const dU = Math.abs(curU - lastU);
    lastU = curU;
    const cameraSettled = dist <= 0.028 && dU < 0.0025;

    // Wait until BOTH hero zipper transition (>= 0.60s) AND 3D camera glide settle
    if (elapsed < 0.6 || (!cameraSettled && elapsed < 1.12)) {
      return;
    }

    gsap.ticker.remove(onTick);
    stage._horizonCleanup = null;

    const subTl = gsap.timeline();
    if (footerEl) {
      subTl.to(
        footerEl,
        { borderTopColor: "rgba(255, 255, 255, 0.13)", duration: 0.36, ease: "power2.out" },
        0
      );
    }
    cards.forEach((card, idx) => {
      const t0 = idx * 0.12;
      subTl.to(
        card,
        {
          autoAlpha: 1,
          y: 0,
          scaleX: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.52,
          ease: "expo.out",
        },
        t0
      );
      subTl.set(card, { clearProps: "clipPath" }, t0 + 0.53);
    });
    stage._horizonTl = subTl;
  };

  stage._horizonCleanup = () => gsap.ticker.remove(onTick);
  gsap.ticker.add(onTick);
}
