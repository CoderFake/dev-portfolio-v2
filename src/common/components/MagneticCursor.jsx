import React, { useEffect, useRef } from "react";

export default function MagneticCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el || window.matchMedia("(hover: none)").matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let curX = mouseX;
    let curY = mouseY;
    let targetSize = 16;
    let curSize = 16;
    let visible = false;
    let rafId = 0;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        curX = mouseX;
        curY = mouseY;
        el.style.opacity = "1";
      }
      const hoverTarget = e.target?.closest?.("[data-cursor]");
      if (hoverTarget) {
        const parsed = Number(hoverTarget.getAttribute("data-cursor"));
        targetSize = Number.isFinite(parsed) && parsed > 0 ? parsed : 72;
      } else {
        targetSize = 16;
      }
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = "0";
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      curSize += (targetSize - curSize) * 0.16;
      el.style.width = `${curSize.toFixed(1)}px`;
      el.style.height = `${curSize.toFixed(1)}px`;
      el.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(
        1
      )}px, 0) translate(-50%, -50%)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <div ref={cursorRef} className="usta-cursor" aria-hidden="true" />;
}
