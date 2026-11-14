import gsap from "gsap";

export function queryManifestoNodes(sec) {
  if (!sec || !sec.classList?.contains("manifesto-section")) return null;
  return {
    sec,
    corners: Array.from(sec.querySelectorAll(".mf-vf-corner")),
    vfTop: sec.querySelector(".mf-vf-top"),
    vfBottom: sec.querySelector(".mf-vf-bottom"),
    badges: Array.from(sec.querySelectorAll(".mf-vf-badge")),
  };
}

function ensureAnimState(sec) {
  if (!sec.__mfAnim) {
    sec.__mfAnim = {
      seqTime: 0,
      exitP: 0,
      running: false,
      resetReq: false,
      shockReq: false,
    };
  }
  return sec.__mfAnim;
}

export function resetManifestoTargets(sec, reducedMotion) {
  const n = queryManifestoNodes(sec);
  if (!n) return;

  const anim = ensureAnimState(sec);
  gsap.killTweensOf(anim);

  if (reducedMotion) {
    anim.seqTime = 5.0;
    anim.exitP = 0;
    anim.running = true;
    anim.resetReq = true;
    gsap.set([n.vfTop, n.vfBottom, ...n.corners].filter(Boolean), {
      clearProps: "transform",
      autoAlpha: 1,
    });
    n.badges.forEach((b) => b.classList.add("is-active"));
    return;
  }

  anim.seqTime = 0;
  anim.exitP = 0;
  anim.running = false;
  anim.resetReq = true;

  n.badges.forEach((b) => b.classList.remove("is-active"));
  if (n.vfTop) gsap.set(n.vfTop, { autoAlpha: 0, y: -10 });
  if (n.vfBottom) gsap.set(n.vfBottom, { autoAlpha: 0, y: 10 });
  if (n.corners.length) gsap.set(n.corners, { autoAlpha: 0, scale: 1.28 });
}

export function appendManifestoEntrance(tl, sec) {
  const n = queryManifestoNodes(sec);
  if (!n) return;

  const anim = ensureAnimState(sec);

  tl.call(
    () => {
      anim.seqTime = 0;
      anim.exitP = 0;
      anim.running = true;
      anim.resetReq = true;
    },
    null,
    0
  );

  if (n.corners.length) {
    tl.to(n.corners, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "expo.out" }, 0.02);
  }
  if (n.vfTop) {
    tl.to(n.vfTop, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power3.out" }, 0.02);
  }
  if (n.vfBottom) {
    tl.to(n.vfBottom, { autoAlpha: 1, y: 0, duration: 0.46, ease: "power3.out" }, 0.08);
  }

  n.badges.forEach((badge, idx) => {
    tl.call(() => badge.classList.add("is-active"), null, 0.08 + idx * 0.45);
  });

  // Hold timeline active during Beat 1 + Beat 2 Rust zoom-out choreography (~2.35s)
  const holdProxy = { u: 0 };
  tl.to(holdProxy, { u: 1, duration: 2.35, ease: "none" }, 0);
}

export function appendManifestoExit(tl, sec) {
  const n = queryManifestoNodes(sec);
  if (!n) return;

  const anim = ensureAnimState(sec);
  const hudTargets = [n.vfTop, n.vfBottom, ...n.corners].filter(Boolean);

  tl.to(hudTargets, { autoAlpha: 0, duration: 0.22, ease: "power2.in" }, 0);
  tl.to(
    anim,
    {
      exitP: 1,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        anim.running = false;
      },
    },
    0
  );
}
