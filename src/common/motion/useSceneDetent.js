import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { scrollTelemetry } from "./scrollVelocityStore";

const SNAP_EASE = (t) => 1 - Math.pow(1 - t, 4);

/**
 * Weighted Cinema Camera Glide + Anti-Overshoot Showreel Detent:
 * - Slows down camera travel between scenes (`1.38s` glide, `0.95s` cushioned snap)
 *   so transitions feel deliberate and unhurried.
 * - Brakes any single mouse-wheel / trackpad flick right on the target frame (`u = k.0000`)
 *   so scrolling never overshoots past the next scene.
 */
export function useSceneDetent({ loaded, locked, sceneCount = 7 }) {
  const lenisRef = useRef(null);
  const snapTimerRef = useRef(0);
  const progTimerRef = useRef(0);

  const lastInputTimeRef = useRef(0);
  const gestureOriginRef = useRef(0);
  const gestureTargetRef = useRef(0);
  const gestureDirRef = useRef(0);
  const parkedAtRef = useRef(0);
  const prevAbsDeltaRef = useRef(0);

  useEffect(() => {
    const getStepPx = () => {
      const maxS = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return maxS / Math.max(1, sceneCount - 1);
    };

    const snapToNearestOrTarget = () => {
      const lenis = lenisRef.current;
      if (!lenis || scrollTelemetry.isProgrammatic) return;
      const stepPx = getStepPx();
      if (stepPx <= 1) return;

      const u = lenis.targetScroll / stepPx;
      const origin = gestureOriginRef.current;
      const dir = gestureDirRef.current;
      const moved = (u - origin) * dir;

      let destIdx = Math.round(u);
      if (dir !== 0 && moved >= 0.14) {
        destIdx = origin + dir;
      } else if (dir !== 0 && moved > -0.14 && moved < 0.14) {
        destIdx = origin;
      }
      destIdx = Math.max(0, Math.min(sceneCount - 1, destIdx));

      const destPx = Math.round(destIdx * stepPx);
      gestureOriginRef.current = destIdx;
      gestureTargetRef.current = destIdx;
      scrollTelemetry.targetScene = destIdx;
      parkedAtRef.current = 0;

      if (Math.abs(lenis.scroll - destPx) > 1.5) {
        lenis.scrollTo(destPx, {
          duration: 0.92,
          easing: SNAP_EASE,
        });
      }
    };

    const scheduleSnap = (delayMs = 150) => {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(snapToNearestOrTarget, delayMs);
    };

    const lenis = new Lenis({
      duration: 1.38,
      easing: SNAP_EASE,
      smoothWheel: true,
      wheelMultiplier: 0.65,
      touchMultiplier: 0.85,
      virtualScroll: (data) => {
        if (!data.event || scrollTelemetry.isProgrammatic) return true;

        const stepPx = getStepPx();
        if (stepPx <= 1) return true;

        const now = performance.now();
        const dt = now - lastInputTimeRef.current;
        lastInputTimeRef.current = now;

        const rawDelta = data.deltaY;
        if (Math.abs(rawDelta) < 0.4) return true;

        const dir = rawDelta > 0 ? 1 : -1;
        const absDelta = Math.abs(rawDelta);

        const isNewPushAfterPark =
          parkedAtRef.current > 0 &&
          now - parkedAtRef.current > 460 &&
          absDelta > prevAbsDeltaRef.current * 1.3 + 5;

        if (dt > 180 || dir !== gestureDirRef.current || isNewPushAfterPark) {
          const baseScene = Math.round(lenis.scroll / stepPx);
          gestureOriginRef.current = baseScene;
          gestureDirRef.current = dir;
          const nextIdx = Math.max(
            0,
            Math.min(sceneCount - 1, baseScene + dir)
          );
          gestureTargetRef.current = nextIdx;
          scrollTelemetry.targetScene = nextIdx;
          parkedAtRef.current = 0;
        }
        prevAbsDeltaRef.current = absDelta;

        const maxChunk = stepPx * 0.16;
        data.deltaY = Math.sign(rawDelta) * Math.min(absDelta, maxChunk);

        // Hard brake right on the target display frame so flicks never overshoot
        const targetPx = Math.round(gestureTargetRef.current * stepPx);
        const curTarget = lenis.targetScroll;
        const nextTarget = curTarget + data.deltaY;

        if (
          (dir > 0 && nextTarget >= targetPx) ||
          (dir < 0 && nextTarget <= targetPx)
        ) {
          const rem = targetPx - curTarget;
          if (!parkedAtRef.current) parkedAtRef.current = now;
          if (Math.abs(rem) < 1) {
            scheduleSnap(120);
            return false;
          }
          data.deltaY = rem;
        }

        scheduleSnap(150);
        return true;
      },
    });

    lenisRef.current = lenis;

    lenis.on("scroll", (e) => {
      scrollTelemetry.velocity = e.velocity || 0;
      scrollTelemetry.direction = e.direction || 1;
      scrollTelemetry.progress = e.progress || 0;
      ScrollTrigger.update();
    });

    const onTouchEnd = () => {
      if (!scrollTelemetry.isProgrammatic) scheduleSnap(110);
    };

    const onKeyDown = (ev) => {
      if (scrollTelemetry.isProgrammatic || lenis.isStopped) return;
      const tag = ev.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      let step = 0;
      if (ev.key === "ArrowDown" || ev.key === "PageDown") step = 1;
      else if (ev.key === "ArrowUp" || ev.key === "PageUp") step = -1;
      if (!step) return;

      ev.preventDefault();
      const stepPx = getStepPx();
      const curIdx = Math.round(lenis.scroll / stepPx);
      const nextIdx = Math.max(0, Math.min(sceneCount - 1, curIdx + step));
      gestureOriginRef.current = nextIdx;
      gestureTargetRef.current = nextIdx;
      scrollTelemetry.targetScene = nextIdx;
      lenis.scrollTo(Math.round(nextIdx * stepPx), {
        duration: 1.15,
        easing: SNAP_EASE,
      });
    };

    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    const tickerFn = (time) => {
      lenis.raf(time * 1000);
      scrollTelemetry.smoothedVelocity +=
        (scrollTelemetry.velocity - scrollTelemetry.smoothedVelocity) * 0.1;
      scrollTelemetry.velocity *= 0.9;
      if (scrollTelemetry.cutFlash > 0.004) {
        scrollTelemetry.cutFlash *= 0.9;
      } else {
        scrollTelemetry.cutFlash = 0;
      }
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.clearTimeout(snapTimerRef.current);
      window.clearTimeout(progTimerRef.current);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [sceneCount]);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (!loaded || locked) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [loaded, locked]);

  const scrollToHash = useCallback(
    (hash, sceneIds = [], opts = {}) => {
      const { immediate = false } = opts;
      const cleanId = String(hash || "").replace(/^#/, "");
      const idx = sceneIds.indexOf(cleanId);
      const maxS = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const stepPx = maxS / Math.max(1, sceneCount - 1);
      const targetEl = hash ? document.querySelector(hash) : null;

      const destPx =
        idx >= 0
          ? Math.round(idx * stepPx)
          : targetEl
          ? targetEl.offsetTop
          : 0;

      if (idx >= 0) {
        gestureOriginRef.current = idx;
        gestureTargetRef.current = idx;
        scrollTelemetry.targetScene = idx;
        parkedAtRef.current = 0;
      }

      if (immediate) {
        window.clearTimeout(snapTimerRef.current);
        window.clearTimeout(progTimerRef.current);
        scrollTelemetry.isProgrammatic = false;
        window.scrollTo(0, destPx);
        if (lenisRef.current) {
          lenisRef.current.scrollTo(destPx, { immediate: true, force: true });
        }
        ScrollTrigger.update();
        return;
      }

      if (lenisRef.current) {
        window.clearTimeout(snapTimerRef.current);
        window.clearTimeout(progTimerRef.current);
        scrollTelemetry.isProgrammatic = true;
        lenisRef.current.scrollTo(destPx, {
          duration: 1.55,
          easing: SNAP_EASE,
          force: true,
          onComplete: () => {
            scrollTelemetry.isProgrammatic = false;
          },
        });
        progTimerRef.current = window.setTimeout(() => {
          scrollTelemetry.isProgrammatic = false;
        }, 1650);
      } else if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    },
    [sceneCount]
  );

  return { scrollToHash };
}
