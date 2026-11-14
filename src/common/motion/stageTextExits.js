import { queryTextModeTargets } from "./stageTextTransitions";
import { appendManifestoExit } from "./manifestoTextFx";

/**
 * Pure GPU-Composited Text Exit when camera flies past Scene A (zero filter:blur repaints)
 */
export function appendCinemaTextExit(tl, sec, sceneIndex) {
  const m = queryTextModeTargets(sec);

  if (sceneIndex === 0 && m.blockWords.length) {
    if (m.sweeps.length) {
      tl.to(m.sweeps, { scaleX: 0, duration: 0.18, ease: "power2.in" }, 0);
    }
    tl.to(
      m.blockWords,
      {
        autoAlpha: 0,
        xPercent: 20,
        skewX: -10,
        duration: 0.28,
        stagger: 0.03,
        ease: "power2.in",
      },
      0.02
    );
  }

  if (sceneIndex === 1) {
    appendManifestoExit(tl, sec);
  }

  if (sceneIndex === 2 && m.sliceTop.length) {
    tl.to(
      m.sliceTop,
      {
        autoAlpha: 0,
        xPercent: 45,
        skewX: 14,
        duration: 0.28,
        stagger: 0.03,
        ease: "power2.in",
      },
      0
    );
    tl.to(
      m.sliceBot,
      {
        autoAlpha: 0,
        xPercent: -45,
        skewX: -14,
        duration: 0.28,
        stagger: 0.03,
        ease: "power2.in",
      },
      0
    );
  }

  if (sceneIndex === 3 && m.cipherCells.length) {
    tl.to(
      m.cipherCells,
      {
        autoAlpha: 0,
        scaleY: 0.2,
        yPercent: -65,
        duration: 0.28,
        stagger: { amount: 0.1 },
        ease: "power2.in",
      },
      0
    );
  }

  if (sceneIndex === 4 && m.echoMain.length) {
    tl.to(
      m.echoMain,
      { autoAlpha: 0, scale: 0.92, duration: 0.28, ease: "power2.in" },
      0
    );
    if (m.colTexts.length) {
      tl.to(
        m.colTexts,
        { autoAlpha: 0, xPercent: 16, duration: 0.24, stagger: 0.03, ease: "power2.in" },
        0
      );
    }
  }

  if (sceneIndex === 5 && m.morphWords.length) {
    tl.to(
      m.morphChars,
      {
        autoAlpha: 0,
        scaleY: 0.32,
        scaleX: 1.65,
        skewX: 18,
        duration: 0.24,
        stagger: { amount: 0.08 },
        ease: "power2.in",
      },
      0
    );
    tl.to(
      m.morphWords,
      {
        clipPath: "polygon(50% 25%, 100% 50%, 50% 75%, 0% 50%)",
        duration: 0.25,
        ease: "power2.in",
      },
      0.01
    );
  }

  if (sceneIndex === 5 && m.flipChars.length) {
    tl.to(
      m.flipChars,
      {
        autoAlpha: 0,
        rotationX: 88,
        yPercent: 36,
        duration: 0.26,
        stagger: { amount: 0.1 },
        ease: "power2.in",
      },
      0
    );
  }

  if (sceneIndex === 6 && (m.zipTop.length || m.zipBot.length)) {
    tl.to(
      m.zipTop,
      { autoAlpha: 0, yPercent: -80, duration: 0.26, stagger: { amount: 0.1 }, ease: "power2.in" },
      0
    );
    tl.to(
      m.zipBot,
      { autoAlpha: 0, yPercent: 80, duration: 0.26, stagger: { amount: 0.1 }, ease: "power2.in" },
      0
    );
  }
}
