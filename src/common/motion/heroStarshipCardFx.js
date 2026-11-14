import gsap from "gsap";

function queryStarshipNodes(root) {
  const pod = root?.classList?.contains("starship-pod-stage")
    ? root
    : root?.querySelector?.(".starship-pod-stage");
  if (!pod) return null;
  return {
    pod,
    lift: pod.querySelector(".starship-pod-lift"),
    rotor: pod.querySelector(".starship-pod-rotor"),
    thruster: pod.querySelector(".starship-thruster-plume"),
    standby: pod.querySelector(".starship-standby-layer"),
    photoWrap: pod.querySelector(".starship-photo-wrap"),
    beamTop: pod.querySelector(".starship-scan-beam.is-top"),
    beamBot: pod.querySelector(".starship-scan-beam.is-bot"),
    flash: pod.querySelector(".starship-ignition-flash"),
    hudBars: pod.querySelectorAll(".starship-hud-bar"),
    pcbSvg: pod.querySelectorAll(".starship-pcb-svg"),
  };
}

export function resetHeroStarshipCard(sec, reducedMotion) {
  const n = queryStarshipNodes(sec);
  if (!n) return;

  n.pod.dataset.readyTilt = reducedMotion ? "1" : "0";

  if (reducedMotion) {
    gsap.set([n.lift, n.rotor, n.photoWrap, n.hudBars, n.pcbSvg], {
      clearProps: "all",
      autoAlpha: 1,
    });
    if (n.standby) gsap.set(n.standby, { autoAlpha: 0 });
    if (n.beamTop) gsap.set(n.beamTop, { autoAlpha: 0 });
    if (n.beamBot) gsap.set(n.beamBot, { autoAlpha: 0 });
    if (n.flash) gsap.set(n.flash, { autoAlpha: 0 });
    if (n.thruster) gsap.set(n.thruster, { autoAlpha: 0 });
    return;
  }

  gsap.set(n.lift, {
    autoAlpha: 0,
    y: 86,
    scale: 0.66,
    rotationX: 0,
    rotationY: 0,
  });
  gsap.set(n.rotor, {
    rotationY: 0,
    rotationX: 12,
    rotationZ: -5,
  });
  if (n.thruster) gsap.set(n.thruster, { autoAlpha: 0, scaleY: 0.3, scaleX: 0.6 });
  if (n.standby) gsap.set(n.standby, { autoAlpha: 1 });
  if (n.photoWrap) {
    gsap.set(n.photoWrap, {
      autoAlpha: 0,
      scale: 1.14,
      clipPath: "inset(50% 0% 50% 0%)",
    });
  }
  if (n.beamTop) gsap.set(n.beamTop, { autoAlpha: 0, top: "50%", scaleX: 0.25 });
  if (n.beamBot) gsap.set(n.beamBot, { autoAlpha: 0, top: "50%", scaleX: 0.25 });
  if (n.flash) gsap.set(n.flash, { autoAlpha: 0 });
  if (n.hudBars.length) gsap.set(n.hudBars, { autoAlpha: 0 });
}

/**
 * Scene 00 Starship PCB Circuit Screen Choreography:
 * 1) 0.00s -> 0.72s: Waits until Hero eyebrow, Shutter-Block title, subtitle & CTAs finish.
 * 2) 0.72s -> 1.72s: Slides upward (y: 86 -> 0) while spinning 3 full 3D turns (0 -> 1080deg).
 * 3) 1.64s -> 2.14s: Ignites dual laser scanbeams and reveals the large portrait inside the PCB frame.
 */
export function appendHeroStarshipCardEntrance(tl, sec) {
  const n = queryStarshipNodes(sec);
  if (!n) return;

  const launchT = 0.72;
  const spinDur = 1.0;
  const revealT = launchT + spinDur - 0.08; // 1.64s

  tl.to(
    n.lift,
    { autoAlpha: 1, duration: 0.16, ease: "power2.out" },
    launchT
  );
  tl.to(
    n.lift,
    { y: 0, scale: 1, duration: 0.84, ease: "expo.out" },
    launchT
  );

  if (n.thruster) {
    tl.fromTo(
      n.thruster,
      { autoAlpha: 0.95, scaleY: 1.4, scaleX: 1.08 },
      { autoAlpha: 0, scaleY: 0.2, scaleX: 0.45, duration: 0.62, ease: "power2.out" },
      launchT + 0.02
    );
  }

  tl.to(
    n.rotor,
    {
      rotationY: 1080,
      rotationX: 0,
      rotationZ: 0,
      duration: spinDur,
      ease: "power2.inOut",
    },
    launchT
  );

  if (n.flash) {
    tl.fromTo(
      n.flash,
      { autoAlpha: 0 },
      { autoAlpha: 0.85, duration: 0.1, ease: "power2.out" },
      revealT
    ).to(
      n.flash,
      { autoAlpha: 0, duration: 0.36, ease: "power2.out" },
      revealT + 0.1
    );
  }

  if (n.standby) {
    tl.to(
      n.standby,
      { autoAlpha: 0, duration: 0.22, ease: "power2.out" },
      revealT + 0.02
    );
  }

  if (n.beamTop && n.beamBot) {
    tl.fromTo(
      n.beamTop,
      { autoAlpha: 1, top: "50%", scaleX: 0.35 },
      { autoAlpha: 0, top: "2%", scaleX: 1, duration: 0.46, ease: "expo.out" },
      revealT
    );
    tl.fromTo(
      n.beamBot,
      { autoAlpha: 1, top: "50%", scaleX: 0.35 },
      { autoAlpha: 0, top: "98%", scaleX: 1, duration: 0.46, ease: "expo.out" },
      revealT
    );
  }

  if (n.photoWrap) {
    tl.to(
      n.photoWrap,
      {
        autoAlpha: 1,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.48,
        ease: "expo.out",
        onComplete: () => {
          gsap.set(n.photoWrap, { clearProps: "clipPath" });
          n.pod.dataset.readyTilt = "1";
        },
      },
      revealT + 0.02
    );
  }

  if (n.hudBars.length) {
    tl.to(
      n.hudBars,
      { autoAlpha: 1, duration: 0.3, ease: "power2.out" },
      revealT + 0.12
    );
  }
}

export function appendHeroStarshipCardExit(tl, sec) {
  const n = queryStarshipNodes(sec);
  if (!n) return;
  n.pod.dataset.readyTilt = "0";
  tl.to(
    n.lift,
    {
      autoAlpha: 0,
      y: -26,
      scale: 0.88,
      duration: 0.26,
      ease: "power2.in",
    },
    0
  );
  tl.to(
    n.rotor,
    { rotationY: "+=180", duration: 0.26, ease: "power2.in" },
    0
  );
}

export function triggerStarshipManualSpin(podEl) {
  const n = queryStarshipNodes(podEl);
  if (!n || n.pod.dataset.spinning === "1") return;
  n.pod.dataset.spinning = "1";
  n.pod.dataset.readyTilt = "0";

  const curRotY = Number(gsap.getProperty(n.rotor, "rotationY")) || 0;
  const targetRotY = Math.round(curRotY / 360) * 360 + 1080;

  const tl = gsap.timeline({
    onComplete: () => {
      n.pod.dataset.spinning = "0";
      n.pod.dataset.readyTilt = "1";
      if (n.photoWrap) gsap.set(n.photoWrap, { clearProps: "clipPath" });
    },
  });

  tl.to(n.lift, { y: -8, scale: 1.03, rotationX: 0, rotationY: 0, duration: 0.18, ease: "power2.out" }, 0)
    .to(n.lift, { y: 0, scale: 1, duration: 0.6, ease: "expo.out" }, 0.18);

  if (n.photoWrap) {
    tl.set(n.photoWrap, { clipPath: "inset(48% 0% 48% 0%)", autoAlpha: 0.12 }, 0.08);
  }
  if (n.standby) {
    tl.set(n.standby, { autoAlpha: 0.92 }, 0.08);
  }

  tl.to(
    n.rotor,
    { rotationY: targetRotY, duration: 0.88, ease: "power2.inOut" },
    0
  );

  if (n.flash) {
    tl.fromTo(n.flash, { autoAlpha: 0.82 }, { autoAlpha: 0, duration: 0.32, ease: "power2.out" }, 0.78);
  }
  if (n.standby) {
    tl.to(n.standby, { autoAlpha: 0, duration: 0.2 }, 0.78);
  }
  if (n.beamTop && n.beamBot) {
    tl.fromTo(n.beamTop, { autoAlpha: 1, top: "50%", scaleX: 0.4 }, { autoAlpha: 0, top: "2%", scaleX: 1, duration: 0.4, ease: "expo.out" }, 0.78);
    tl.fromTo(n.beamBot, { autoAlpha: 1, top: "50%", scaleX: 0.4 }, { autoAlpha: 0, top: "98%", scaleX: 1, duration: 0.4, ease: "expo.out" }, 0.78);
  }
  if (n.photoWrap) {
    tl.to(n.photoWrap, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.42, ease: "expo.out" }, 0.8);
  }
}
