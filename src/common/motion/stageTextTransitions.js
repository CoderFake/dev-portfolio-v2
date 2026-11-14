import gsap from "gsap";
import { appendLowerSceneTextEntrance } from "./stageTextLowerFx";
import {
  appendManifestoEntrance,
  resetManifestoTargets,
} from "./manifestoTextFx";

export const CIPHER_GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/%<>*+=";

export function queryTextModeTargets(sec) {
  return {
    blockWords: sec.querySelectorAll(".tx-block-word"),
    blockCurtains: sec.querySelectorAll(".tx-block-curtain"),
    sweeps: sec.querySelectorAll(".km-hl-sweep"),
    scanWords: sec.querySelectorAll(".tx-scan-word"),
    scanEven: sec.querySelectorAll('.tx-scan-word[data-parity="even"]'),
    scanOdd: sec.querySelectorAll('.tx-scan-word[data-parity="odd"]'),
    scanLit: sec.querySelectorAll(".tx-scan-lit"),
    sliceTop: sec.querySelectorAll(".tx-slice-top"),
    sliceBot: sec.querySelectorAll(".tx-slice-bot"),
    sliceLasers: sec.querySelectorAll(".tx-slice-laser"),
    cipherCells: sec.querySelectorAll(".tx-cipher-cell"),
    cipherChars: sec.querySelectorAll(".tx-cipher-char"),
    echoTop: sec.querySelectorAll(".tx-echo-ghost.echo-top"),
    echoBot: sec.querySelectorAll(".tx-echo-ghost.echo-bot"),
    echoMain: sec.querySelectorAll(".tx-echo-main"),
    colTexts: sec.querySelectorAll(".tx-col-text"),
    colCurtains: sec.querySelectorAll(".tx-col-curtain"),
    morphWords: sec.querySelectorAll(".tx-morph-word"),
    morphChars: sec.querySelectorAll(".tx-morph-char"),
    morphPrisms: sec.querySelectorAll(".tx-morph-prism"),
    flipChars: sec.querySelectorAll(".tx-flip-char"),
    zipTop: sec.querySelectorAll('.email-char[data-zip="top"]'),
    zipBot: sec.querySelectorAll('.email-char[data-zip="bot"]'),
    flare: sec.querySelectorAll(".tx-anamorphic-flare"),
  };
}

export function resetTextModeTargets(sec, reducedMotion) {
  resetManifestoTargets(sec, reducedMotion);
  const m = queryTextModeTargets(sec);
  if (reducedMotion) {
    gsap.set(
      [
        m.blockWords,
        m.scanWords,
        m.sliceTop,
        m.sliceBot,
        m.cipherCells,
        m.echoMain,
        m.colTexts,
        m.morphWords,
        m.morphChars,
        m.flipChars,
        m.zipTop,
        m.zipBot,
      ],
      { clearProps: "all", autoAlpha: 1 }
    );
    gsap.set(m.sweeps, { scaleX: 1 });
    gsap.set(m.scanLit, { clipPath: "inset(0 0% 0 0)" });
    return;
  }

  if (m.blockWords.length) {
    gsap.set(m.blockWords, {
      autoAlpha: 0,
      xPercent: -22,
      skewX: 10,
    });
    gsap.set(m.blockCurtains, { scaleX: 0, transformOrigin: "left center" });
    gsap.set(m.sweeps, { scaleX: 0, transformOrigin: "left center" });
  }

  if (m.scanWords.length) {
    gsap.set(m.scanEven, {
      autoAlpha: 0,
      x: -36,
      skewX: 14,
      scaleX: 1,
      scaleY: 1,
    });
    gsap.set(m.scanOdd, {
      autoAlpha: 0,
      x: 36,
      skewX: -14,
      scaleX: 1,
      scaleY: 1,
    });
    gsap.set(m.scanLit, { clipPath: "inset(0 100% 0 0)" });
  }

  if (m.sliceTop.length) {
    gsap.set(m.sliceTop, {
      autoAlpha: 0,
      xPercent: -56,
      skewX: -16,
    });
    gsap.set(m.sliceBot, {
      autoAlpha: 0,
      xPercent: 56,
      skewX: 16,
    });
    gsap.set(m.sliceLasers, { scaleX: 0, autoAlpha: 0 });
  }

  if (m.cipherCells.length) {
    gsap.set(m.cipherCells, {
      autoAlpha: 0,
      scaleY: 0.2,
      yPercent: -56,
    });
    m.cipherChars.forEach((node) => {
      node.textContent = node.dataset.final || "";
      node.parentElement?.classList.remove("is-scrambling");
    });
  }

  if (m.echoMain.length) {
    gsap.set(m.echoTop, { autoAlpha: 0, yPercent: -85, scale: 1.1 });
    gsap.set(m.echoBot, { autoAlpha: 0, yPercent: 85, scale: 1.1 });
    gsap.set(m.echoMain, { autoAlpha: 0, scale: 1.12 });
    gsap.set(m.colTexts, { autoAlpha: 0, xPercent: -18 });
    gsap.set(m.colCurtains, { scaleX: 0, transformOrigin: "left center" });
  }

  if (m.morphWords.length) {
    gsap.set(m.morphWords, {
      clipPath: "polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)",
    });
    gsap.set(m.morphChars, {
      autoAlpha: 0,
      scaleY: 2.25,
      scaleX: 0.3,
      skewX: -24,
      yPercent: 42,
    });
    gsap.set(m.morphPrisms, {
      autoAlpha: 0,
      scale: 0.25,
      skewX: -18,
    });
  }

  if (m.flipChars.length) {
    gsap.set(m.flipChars, {
      autoAlpha: 0,
      rotationX: -96,
      yPercent: -42,
    });
  }

  if (m.zipTop.length || m.zipBot.length) {
    gsap.set(m.zipTop, {
      autoAlpha: 0,
      yPercent: -115,
      skewX: -12,
    });
    gsap.set(m.zipBot, {
      autoAlpha: 0,
      yPercent: 115,
      skewX: 12,
    });
    gsap.set(m.flare, { scaleX: 0, autoAlpha: 0 });
  }
}

/**
 * 100% GPU-Composited Text Entrances Across All 7 Scenes:
 * Starts immediately at 0.02s - 0.08s with zero filter:blur or textShadow repaints
 * so every heading travels smoothly WITH the 3D Z-Depth Camera Zoom!
 */
export function appendCinemaTextEntrance(tl, sec, sceneIndex) {
  const m = queryTextModeTargets(sec);

  // FX 01: Shutter Curtain Wipe (Scene 0)
  if (sceneIndex === 0 && m.blockWords.length) {
    tl.fromTo(
      m.blockCurtains,
      { scaleX: 0, transformOrigin: "left center" },
      { scaleX: 1, duration: 0.22, stagger: 0.06, ease: "power2.inOut" },
      0.02
    );
    tl.fromTo(
      m.blockWords,
      { autoAlpha: 0, xPercent: -20, skewX: 10 },
      {
        autoAlpha: 1,
        xPercent: 0,
        skewX: 0,
        duration: 0.52,
        stagger: 0.06,
        ease: "expo.out",
      },
      0.08
    );
    tl.fromTo(
      m.blockCurtains,
      { scaleX: 1, transformOrigin: "right center" },
      { scaleX: 0, duration: 0.34, stagger: 0.06, ease: "expo.out" },
      0.16
    );
    if (m.sweeps.length) {
      tl.fromTo(
        m.sweeps,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.48, stagger: 0.06, ease: "expo.out" },
        0.24
      );
    }
  }

  // FX 02: 3D Cylinder Prism Drum + Chromatic RGB Convergence + Live Counters (Scene 1)
  if (sceneIndex === 1) {
    appendManifestoEntrance(tl, sec);
  }

  // FX 03: 50/50 Split-Slice + Plasma Laser (Scene 2 — About)
  if (sceneIndex === 2 && m.sliceTop.length) {
    tl.fromTo(
      m.sliceLasers,
      { scaleX: 0, autoAlpha: 0 },
      { scaleX: 1.06, autoAlpha: 1, duration: 0.24, stagger: 0.06, ease: "power2.out" },
      0.02
    );
    tl.fromTo(
      m.sliceTop,
      { autoAlpha: 0, xPercent: -54, skewX: -16 },
      {
        autoAlpha: 1,
        xPercent: 0,
        skewX: 0,
        duration: 0.56,
        stagger: 0.08,
        ease: "expo.out",
      },
      0.05
    );
    tl.fromTo(
      m.sliceBot,
      { autoAlpha: 0, xPercent: 54, skewX: 16 },
      {
        autoAlpha: 1,
        xPercent: 0,
        skewX: 0,
        duration: 0.56,
        stagger: 0.08,
        ease: "expo.out",
      },
      0.05
    );
    tl.to(
      m.sliceLasers,
      { scaleX: 0, autoAlpha: 0, duration: 0.32, stagger: 0.06, ease: "power2.inOut" },
      0.34
    );
  }

  // FX 04: Cipher Matrix Decode (Scene 3 — Selected Systems)
  if (sceneIndex === 3 && m.cipherCells.length) {
    const chars = Array.from(m.cipherChars);
    tl.fromTo(
      m.cipherCells,
      { autoAlpha: 0, scaleY: 0.2, yPercent: -56 },
      {
        autoAlpha: 1,
        scaleY: 1,
        yPercent: 0,
        duration: 0.36,
        stagger: 0.024,
        ease: "back.out(1.4)",
      },
      0.03
    );

    const decodeDuration = 0.68;
    const state = { p: 0 };
    tl.to(
      state,
      {
        p: 1,
        duration: decodeDuration,
        ease: "none",
        onUpdate: () => {
          const tick = Math.floor(performance.now() * 0.036);
          for (let idx = 0; idx < chars.length; idx++) {
            const node = chars[idx];
            const finalCh = node.dataset.final || "";
            const startAt = (idx / Math.max(1, chars.length)) * 0.62;
            const lockAt = startAt + 0.32;
            if (state.p >= lockAt) {
              if (node.textContent !== finalCh) node.textContent = finalCh;
              node.parentElement?.classList.remove("is-scrambling");
            } else if (state.p >= startAt) {
              node.parentElement?.classList.add("is-scrambling");
              node.textContent =
                CIPHER_GLYPHS[(tick + idx * 13) % CIPHER_GLYPHS.length];
            }
          }
        },
        onComplete: () => {
          chars.forEach((node) => {
            node.textContent = node.dataset.final || "";
            node.parentElement?.classList.remove("is-scrambling");
          });
        },
      },
      0.04
    );
  }

  appendLowerSceneTextEntrance(tl, m, sceneIndex);
}
