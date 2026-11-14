import gsap from "gsap";
import {
  appendCinemaTextEntrance,
  resetTextModeTargets,
} from "./stageTextTransitions";
import { appendCinemaTextExit } from "./stageTextExits";
import {
  appendCinemaCardExit,
  playCardDeckAndBadges,
  resetCardDeckPrimitives,
} from "./stageCardDeckCues";
import {
  appendHeroStarshipCardEntrance,
  appendHeroStarshipCardExit,
  resetHeroStarshipCard,
} from "./heroStarshipCardFx";

export function querySharedTargets(sec) {
  return {
    eyebrow: sec.querySelectorAll(".eyebrow-kinetic"),
    copyWords: sec.querySelectorAll(".km-copy-word"),
    blocks: sec.querySelectorAll(".stage-block"),
  };
}

export function resetSingleScene(sec, reducedMotion) {
  const t = querySharedTargets(sec);
  resetTextModeTargets(sec, reducedMotion);
  resetCardDeckPrimitives(sec, reducedMotion);
  if (sec.dataset.sceneIndex === "0") {
    resetHeroStarshipCard(sec, reducedMotion);
  }

  if (sec.dataset.sceneIndex === "3") {
    sec.dispatchEvent(
      new CustomEvent("kiro:ribbon-cmd", {
        detail: { action: "reset", reducedMotion },
      })
    );
  }

  if (reducedMotion) {
    gsap.set([t.eyebrow, t.copyWords, t.blocks], {
      clearProps: "all",
      autoAlpha: 1,
    });
    return;
  }

  if (t.eyebrow.length) {
    gsap.set(t.eyebrow, { autoAlpha: 0, x: -16 });
  }
  if (t.copyWords.length) {
    gsap.set(t.copyWords, { yPercent: 86, autoAlpha: 0 });
  }
  if (t.blocks.length) {
    gsap.set(t.blocks, { y: 20, scale: 0.96, autoAlpha: 0 });
  }
}

export function resetScenePrimitives(scenes, reducedMotion) {
  scenes.forEach((sec) => resetSingleScene(sec, reducedMotion));
}

/**
 * Synchronized Depth-Camera + Element Entrance Sequence across ALL 7 scenes:
 * Every primitive (eyebrow, display heading, subtitle words, 3D cards, blocks, boom badges)
 * materializes immediately (0.00s - 0.18s) so all elements travel TOGETHER WITH the 3D camera zoom!
 */
export function buildSceneEnterTimeline(sec, sceneIndex, reducedMotion) {
  if (!sec || reducedMotion) return null;

  resetSingleScene(sec, false);
  const t = querySharedTargets(sec);
  const tl = gsap.timeline();

  if (t.eyebrow.length) {
    tl.to(
      t.eyebrow,
      { autoAlpha: 1, x: 0, duration: 0.38, ease: "power3.out" },
      sceneIndex === 5 ? 0.34 : 0
    );
  }

  appendCinemaTextEntrance(tl, sec, sceneIndex);

  if (t.copyWords.length) {
    if (sceneIndex === 5) {
      tl.fromTo(
        t.copyWords,
        {
          autoAlpha: 0,
          scaleX: 0.34,
          scaleY: 1.42,
          skewX: -18,
          yPercent: 34,
        },
        {
          autoAlpha: 1,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          yPercent: 0,
          duration: 0.46,
          stagger: { amount: 0.18 },
          ease: "back.out(1.65)",
        },
        0.36
      );
    } else {
      tl.to(
        t.copyWords,
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.46,
          stagger: { amount: 0.22 },
          ease: "power3.out",
        },
        0.05
      );
    }
  }

  if (t.blocks.length) {
    const blockStart = sceneIndex === 5 ? 0.08 : 0.04;
    tl.to(
      t.blocks,
      {
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.46,
        stagger: 0.05,
        ease: "expo.out",
      },
      blockStart
    );
  }

  const cardBaseMap = { 2: 0.04, 3: 0.06, 4: 0.04, 5: 0.02, 6: 0.05 };
  const cardBaseTime = cardBaseMap[sceneIndex] ?? 0.05;
  playCardDeckAndBadges(sec, tl, cardBaseTime);

  if (sceneIndex === 0) {
    appendHeroStarshipCardEntrance(tl, sec);
  }

  if (sceneIndex === 3) {
    tl.add(() => {
      sec.dispatchEvent(
        new CustomEvent("kiro:ribbon-cmd", { detail: { action: "enter" } })
      );
    }, 0.02);
  }

  return tl;
}

/**
 * Sleek GPU-only Exit Sequence while outgoing Scene A zooms past the camera lens
 */
export function buildSceneExitTimeline(sec, sceneIndex, onDone) {
  if (!sec) return null;
  const t = querySharedTargets(sec);
  const tl = gsap.timeline({ onComplete: onDone });

  if (t.eyebrow.length) {
    tl.to(
      t.eyebrow,
      { autoAlpha: 0, x: 14, duration: 0.24, ease: "power2.in" },
      0
    );
  }

  appendCinemaTextExit(tl, sec, sceneIndex);
  appendCinemaCardExit(tl, sec);
  if (sceneIndex === 0) {
    appendHeroStarshipCardExit(tl, sec);
  }

  if (sceneIndex === 3) {
    sec.dispatchEvent(
      new CustomEvent("kiro:ribbon-cmd", { detail: { action: "exit" } })
    );
  }

  if (t.copyWords.length) {
    tl.to(
      t.copyWords,
      {
        yPercent: -65,
        autoAlpha: 0,
        duration: 0.26,
        stagger: { amount: 0.08 },
        ease: "power2.in",
      },
      0.01
    );
  }

  if (t.blocks.length) {
    tl.to(
      t.blocks,
      {
        y: -16,
        scale: 0.97,
        autoAlpha: 0,
        duration: 0.26,
        stagger: 0.04,
        ease: "power2.in",
      },
      0.02
    );
  }

  return tl;
}
