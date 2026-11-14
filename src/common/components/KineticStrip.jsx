import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { scrollTelemetry } from "../motion/scrollVelocityStore";

export default function KineticStrip({
  children,
  duration = 28,
  reverse = false,
  className = "",
}) {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const fromPct = reverse ? -50 : 0;
    const toPct = reverse ? 0 : -50;
    let hovered = false;
    let currentScale = 1;
    let currentSkew = 0;

    const loopTween = gsap.fromTo(
      track,
      { xPercent: fromPct },
      {
        xPercent: toPct,
        duration,
        ease: "none",
        repeat: -1,
      }
    );

    const setSkewX = gsap.quickSetter(track, "skewX", "deg");

    const onTick = () => {
      const absVel = Math.min(Math.abs(scrollTelemetry.smoothedVelocity), 28);
      const targetScale = hovered ? 0.14 : 1 + absVel * 0.14;
      currentScale += (targetScale - currentScale) * 0.12;
      loopTween.timeScale(currentScale);

      const dirSign = reverse ? -1 : 1;
      const rawSkew = hovered
        ? 0
        : gsap.utils.clamp(-6.5, 6.5, scrollTelemetry.smoothedVelocity * 0.24 * dirSign);
      currentSkew += (rawSkew - currentSkew) * 0.14;
      setSkewX(currentSkew);
    };

    gsap.ticker.add(onTick);

    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };

    track.addEventListener("mouseenter", onEnter);
    track.addEventListener("mouseleave", onLeave);

    return () => {
      gsap.ticker.remove(onTick);
      track.removeEventListener("mouseenter", onEnter);
      track.removeEventListener("mouseleave", onLeave);
      loopTween.kill();
    };
  }, [duration, reverse]);

  return (
    <div className={`kinetic-strip-wrap ${className}`}>
      <div ref={trackRef} className="kinetic-strip-track">
        <div className="kinetic-strip-group">{children}</div>
        <div className="kinetic-strip-group" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
