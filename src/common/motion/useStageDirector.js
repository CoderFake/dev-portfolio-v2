import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollTelemetry } from "./scrollVelocityStore";
import { createStageDepthCamera } from "./stageDepthCamera";
import {
  buildSceneEnterTimeline,
  buildSceneExitTimeline,
  resetScenePrimitives,
  resetSingleScene,
} from "./stageSceneCues";

gsap.registerPlugin(ScrollTrigger);

/**
 * Cinema-Tempo Stage Director:
 * - Decouples element reveal speed from wheel velocity so headings, subtitles,
 *   3D oblique cards, and mini-firework badges always unfold slowly and gracefully
 *   over ~2.5s - 3.2s (like an After Effects / Remotion agency film).
 * - Smoothly exits outgoing scenes (~0.5s) as the 3D particle cloud morphs.
 */
export function useStageDirector({ stageRef, loaded, lang, sceneCount = 7 }) {
  const [activeScene, setActiveScene] = useState(0);
  const [progress, setProgress] = useState(0);
  const lastSceneRef = useRef(0);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || !loaded) return;

    const scenes = Array.from(stageEl.querySelectorAll(".stage-scene"));
    if (!scenes.length) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Per-scene state: "hidden" | "entered" | "exiting"
    const sceneStates = scenes.map(() => "hidden");
    const activeTls = scenes.map(() => null);

    const killSceneTl = (idx) => {
      if (activeTls[idx]) {
        activeTls[idx].kill();
        activeTls[idx] = null;
      }
    };

    const enterScene = (idx, forceRestart = false) => {
      const sec = scenes[idx];
      if (!sec) return;
      if (sceneStates[idx] === "entered" && !forceRestart) return;

      killSceneTl(idx);
      sceneStates[idx] = "entered";
      sec.dataset.stageState = "entered";
      sec.style.visibility = "visible";
      sec.style.pointerEvents = "auto";
      const ribbonShell = sec.querySelector(".trionn-stage-shell");
      if (ribbonShell) ribbonShell.style.visibility = "visible";

      if (reducedMotion) {
        resetSingleScene(sec, true);
        return;
      }
      activeTls[idx] = buildSceneEnterTimeline(sec, idx, false);
    };

    const exitScene = (idx) => {
      const sec = scenes[idx];
      if (!sec || sceneStates[idx] !== "entered") return;

      killSceneTl(idx);
      sec.style.pointerEvents = "none";

      if (reducedMotion) {
        sceneStates[idx] = "hidden";
        sec.dataset.stageState = "hidden";
        sec.style.visibility = "hidden";
        return;
      }

      sceneStates[idx] = "exiting";
      sec.dataset.stageState = "exiting";
      activeTls[idx] = buildSceneExitTimeline(sec, idx, () => {
        if (sceneStates[idx] === "exiting") {
          sceneStates[idx] = "hidden";
          sec.dataset.stageState = "hidden";
          const curU = scrollTelemetry.sceneFloat;
          const keepSpiralUpExit =
            idx === 3 && ((curU > 2.98 && curU < 3.47) || sec.dataset.spiralSnaking === "1");
          if (keepSpiralUpExit) {
            const ribbonShell = sec.querySelector(".trionn-stage-shell");
            if (ribbonShell) ribbonShell.style.visibility = "hidden";
          } else {
            sec.style.visibility = "hidden";
          }
          resetSingleScene(sec, false);
          activeTls[idx] = null;
        }
      });
    };

    const syncScenesWithCamera = (u) => {
      scenes.forEach((sec, i) => {
        const dist = Math.abs(u - i);

        // During multi-scene navbar jump, skip intermediate pass-through scenes
        const skipIntermediate =
          scrollTelemetry.isProgrammatic && scrollTelemetry.targetScene !== i;

        // Strict non-overlapping handoff in BOTH scroll directions:
        // Old scene fades to 0 by dist = 0.39 (< 0.5s) and exits at dist > 0.47;
        // New scene enters only once dist <= 0.45 (guaranteed zero overlap!)
        if (dist <= 0.45 && !skipIntermediate) {
          enterScene(i, false);
        } else if (dist > 0.47 && sceneStates[i] === "entered") {
          exitScene(i);
        } else if (
          i === 3 &&
          ((u > 3.01 && u < 3.47) || sec.dataset.spiralSnaking === "1")
        ) {
          sec.style.visibility = "visible";
          sec.style.pointerEvents = "none";
          if (sceneStates[i] === "hidden") {
            const ribbonShell = sec.querySelector(".trionn-stage-shell");
            if (ribbonShell) ribbonShell.style.visibility = "hidden";
          }
        } else if (dist > 0.5 && sceneStates[i] === "hidden") {
          sec.style.visibility = "hidden";
          sec.style.pointerEvents = "none";
        }
      });
    };

    const onReplayEvent = (ev) => {
      const idx =
        typeof ev?.detail?.sceneIndex === "number"
          ? ev.detail.sceneIndex
          : lastSceneRef.current;
      enterScene(idx, true);
    };

    const onStageHeadingClick = (ev) => {
      if (ev.target.closest("a, button")) return;
      const triggerNode = ev.target.closest(
        ".km-heading, .manifesto-statement, .tx-echo-stage"
      );
      if (!triggerNode) return;
      const sec = triggerNode.closest(".stage-scene");
      const idx = Number(sec?.dataset?.sceneIndex);
      if (!Number.isNaN(idx)) {
        enterScene(idx, true);
      }
    };

    const depthCamera = createStageDepthCamera(scenes, reducedMotion);
    window.addEventListener("kiro:replay-scene", onReplayEvent);
    stageEl.addEventListener("click", onStageHeadingClick);

    const ctx = gsap.context(() => {
      resetScenePrimitives(scenes, reducedMotion);
      scenes.forEach((sec) => {
        sec.style.visibility = "hidden";
        sec.style.pointerEvents = "none";
      });

      ScrollTrigger.create({
        trigger: "#scroll-track",
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          const u = p * (sceneCount - 1);

          scrollTelemetry.sceneFloat = u;
          scrollTelemetry.transitionWave = Math.pow(
            Math.sin((u % 1) * Math.PI),
            2
          );

          syncScenesWithCamera(u);
          setProgress(p);

          const nearest = Math.round(u);
          if (nearest !== lastSceneRef.current) {
            lastSceneRef.current = nearest;
            scrollTelemetry.cutFlash = 0.68;
          }
          setActiveScene((prev) => (prev === nearest ? prev : nearest));
        },
      });

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const initP = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const initU = initP * (sceneCount - 1);
      const initIdx = Math.round(initU);

      scrollTelemetry.sceneFloat = initU;
      scrollTelemetry.targetScene = initIdx;
      scrollTelemetry.transitionWave = Math.pow(
        Math.sin((initU % 1) * Math.PI),
        2
      );
      lastSceneRef.current = initIdx;
      setProgress(initP);
      setActiveScene(initIdx);
      enterScene(initIdx, true);
      depthCamera.syncImmediate(initU);
      gsap.ticker.add(depthCamera.tick);
      ScrollTrigger.refresh();
    }, stageEl);

    return () => {
      gsap.ticker.remove(depthCamera.tick);
      depthCamera.dispose();
      window.removeEventListener("kiro:replay-scene", onReplayEvent);
      stageEl.removeEventListener("click", onStageHeadingClick);
      scenes.forEach((_, i) => killSceneTl(i));
      ctx.revert();
    };
  }, [stageRef, loaded, lang, sceneCount]);

  return { activeScene, progress };
}
