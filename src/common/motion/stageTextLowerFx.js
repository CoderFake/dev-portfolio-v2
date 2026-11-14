import gsap from "gsap";

export function appendLowerSceneTextEntrance(tl, m, sceneIndex) {
  // FX 05: Triple Wireframe Echo Convergence + Synchronized Column Curtains (Scene 4 — Expertise)
  if (sceneIndex === 4 && m.echoMain.length) {
    tl.fromTo(
      m.echoTop,
      { autoAlpha: 0, yPercent: -85, scale: 1.1 },
      { autoAlpha: 0.9, yPercent: -38, scale: 1.04, duration: 0.3, ease: "power2.out" },
      0.02
    );
    tl.fromTo(
      m.echoBot,
      { autoAlpha: 0, yPercent: 85, scale: 1.1 },
      { autoAlpha: 0.9, yPercent: 38, scale: 1.04, duration: 0.3, ease: "power2.out" },
      0.02
    );
    tl.fromTo(
      m.echoMain,
      { autoAlpha: 0, scale: 1.12 },
      { autoAlpha: 1, scale: 1, duration: 0.58, ease: "expo.out" },
      0.06
    );
    tl.to(
      [m.echoTop, m.echoBot],
      { autoAlpha: 0, yPercent: 0, scale: 1, duration: 0.42, ease: "expo.inOut" },
      0.32
    );

    if (m.colCurtains.length) {
      tl.fromTo(
        m.colCurtains,
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.2, stagger: 0.08, ease: "power2.inOut" },
        0.12
      );
      tl.fromTo(
        m.colTexts,
        { autoAlpha: 0, xPercent: -18 },
        { autoAlpha: 1, xPercent: 0, duration: 0.42, stagger: 0.08, ease: "expo.out" },
        0.18
      );
      tl.fromTo(
        m.colCurtains,
        { scaleX: 1, transformOrigin: "right center" },
        { scaleX: 0, duration: 0.3, stagger: 0.08, ease: "expo.out" },
        0.26
      );
    }
  }

  // FX 06: Diamond-Shard Polygon Morph + Elastic Glyph Stretch (Scene 5 — Journey)
  // Synchronized at 0.34s right as the Top-Left Square-Framed Hoverboard opens!
  if (sceneIndex === 5 && m.morphWords.length) {
    const hT0 = 0.34;
    if (m.morphPrisms.length) {
      tl.fromTo(
        m.morphPrisms,
        {
          autoAlpha: 0,
          scaleX: 0.18,
          scaleY: 1.35,
          skewX: -24,
          clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
        },
        {
          autoAlpha: 0.95,
          scaleX: 1.06,
          scaleY: 1,
          skewX: -8,
          clipPath: "polygon(6% 0%, 100% 0%, 94% 100%, 0% 100%)",
          duration: 0.2,
          stagger: 0.055,
          ease: "power3.out",
        },
        hT0
      ).to(
        m.morphPrisms,
        {
          autoAlpha: 0,
          scaleX: 1.28,
          skewX: 0,
          duration: 0.24,
          stagger: 0.055,
          ease: "expo.out",
        },
        hT0 + 0.19
      );
    }

    tl.fromTo(
      m.morphWords,
      { clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" },
      {
        clipPath: "polygon(-6% -10%, 106% -10%, 106% 110%, -6% 110%)",
        duration: 0.42,
        stagger: 0.055,
        ease: "expo.out",
        onComplete: () => gsap.set(m.morphWords, { clearProps: "clipPath" }),
      },
      hT0 + 0.01
    );

    tl.fromTo(
      m.morphChars,
      {
        autoAlpha: 0,
        scaleY: 2.25,
        scaleX: 0.3,
        skewX: -24,
        yPercent: 42,
      },
      {
        autoAlpha: 1,
        scaleY: 1,
        scaleX: 1,
        skewX: 0,
        yPercent: 0,
        duration: 0.5,
        stagger: 0.014,
        ease: "elastic.out(1, 0.68)",
      },
      hT0 + 0.02
    );
  }

  // FX 07: Anamorphic Flare + Zipper Char Interlock (Scene 6 — Contact)
  if (sceneIndex === 6 && (m.zipTop.length || m.zipBot.length)) {
    tl.fromTo(
      m.flare,
      { scaleX: 0, autoAlpha: 0 },
      { scaleX: 1.08, autoAlpha: 1, duration: 0.3, ease: "power2.out" },
      0.03
    );
    tl.fromTo(
      m.zipTop,
      { autoAlpha: 0, yPercent: -115, skewX: -12 },
      {
        autoAlpha: 1,
        yPercent: 0,
        skewX: 0,
        duration: 0.5,
        stagger: 0.026,
        ease: "expo.out",
      },
      0.06
    );
    tl.fromTo(
      m.zipBot,
      { autoAlpha: 0, yPercent: 115, skewX: 12 },
      {
        autoAlpha: 1,
        yPercent: 0,
        skewX: 0,
        duration: 0.5,
        stagger: 0.026,
        ease: "expo.out",
      },
      0.08
    );
    tl.to(
      m.flare,
      { scaleX: 0, autoAlpha: 0, duration: 0.4, ease: "power2.inOut" },
      0.36
    );
  }
}
