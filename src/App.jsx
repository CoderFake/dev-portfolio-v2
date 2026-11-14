import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { scrollTelemetry } from "./common/motion/scrollVelocityStore";
import { useStageDirector } from "./common/motion/useStageDirector";
import { useSceneDetent } from "./common/motion/useSceneDetent";
import CosmicParticleCanvas from "./webgl/CosmicParticleCanvas";
import MagneticCursor from "./common/components/MagneticCursor";
import BootSequenceLoader from "./common/components/BootSequenceLoader";
import SiteHeader from "./common/components/SiteHeader";
import StageTimelineHud from "./common/components/StageTimelineHud";
import ProjectDetailDrawer from "./common/components/ProjectDetailDrawer";
import HeroSection from "./sections/HeroSection";
import ManifestoSection from "./sections/ManifestoSection";
import AboutSection from "./sections/AboutSection";
import SolutionsSection from "./sections/SolutionsSection";
import ExpertiseSection from "./sections/ExpertiseSection";
import JourneySection from "./sections/JourneySection";
import ContactSection from "./sections/ContactSection";

gsap.registerPlugin(ScrollTrigger);

const SCENE_IDS = [
  "home",
  "manifesto",
  "about",
  "solutions",
  "expertise",
  "journey",
  "contacts",
];

const SCENE_STEP_VH = 180;

function CosmicPortfolioShell() {
  const { lang, content } = useLanguage();
  const meta = content?.meta || {};
  const hud = content?.ui?.hud || {};

  const [selectedProject, setSelectedProject] = useState(null);
  const [inspectClosing, setInspectClosing] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loaderGone, setLoaderGone] = useState(false);

  const stageRef = useRef(null);
  const activeSceneRef = useRef(0);
  const initialHashRef = useRef(
    typeof window !== "undefined" ? window.location.hash : ""
  );
  const orbitStepRef = useRef(0);
  const yawProxyRef = useRef({ val: 0 });
  const yawTweenRef = useRef(null);
  const lastYawTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      yawTweenRef.current?.kill();
      scrollTelemetry.inspectYaw = 0;
      scrollTelemetry.inspectSpinVel = 0;
      scrollTelemetry.inspectOpenProgress = 0;
      scrollTelemetry.inspectActive = false;
    };
  }, []);

  const animateOrbitToStep = useCallback((nextStep, onComplete) => {
    yawTweenRef.current?.kill();
    const targetYaw = nextStep * Math.PI;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lastYawTimeRef.current = performance.now();
    let prevYaw = yawProxyRef.current.val;

    yawTweenRef.current = gsap.to(yawProxyRef.current, {
      val: targetYaw,
      duration: reduced ? 0.05 : 1.08,
      ease: "power3.inOut",
      onUpdate: () => {
        const now = performance.now();
        const dt = Math.max(0.004, Math.min(0.05, (now - lastYawTimeRef.current) / 1000));
        lastYawTimeRef.current = now;
        const cur = yawProxyRef.current.val;
        scrollTelemetry.inspectYaw = cur;
        scrollTelemetry.inspectSpinVel = (cur - prevYaw) / dt;
        scrollTelemetry.inspectOpenProgress = 0.5 * (1 - Math.cos(cur));
        scrollTelemetry.inspectActive = scrollTelemetry.inspectOpenProgress > 0.001;
        prevYaw = cur;
      },
      onComplete: () => {
        const isOpen = nextStep % 2 === 1;
        scrollTelemetry.inspectYaw = targetYaw;
        scrollTelemetry.inspectSpinVel = 0;
        scrollTelemetry.inspectOpenProgress = isOpen ? 1 : 0;
        scrollTelemetry.inspectActive = isOpen;
        onComplete?.();
      },
    });
  }, []);

  const handleCloseProject = useCallback(() => {
    if (orbitStepRef.current % 2 === 0) return;
    setInspectClosing(true);
    // Continue rotating forward ANOTHER +180 deg (PI -> 2*PI) back to Selected Systems
    orbitStepRef.current += 1;
    animateOrbitToStep(orbitStepRef.current, () => {
      setSelectedProject(null);
      setInspectClosing(false);
    });
  }, [animateOrbitToStep]);

  const handleSelectProject = useCallback(
    (proj) => {
      if (!proj) {
        handleCloseProject();
        return;
      }
      setSelectedProject(proj);
      setInspectClosing(false);
      if (orbitStepRef.current % 2 === 0) {
        // Rotate camera +180 deg (0 -> PI) toward the 3D Neutron Star hemisphere
        orbitStepRef.current += 1;
        animateOrbitToStep(orbitStepRef.current);
      }
    },
    [animateOrbitToStep, handleCloseProject]
  );

  const { activeScene, progress } = useStageDirector({
    stageRef,
    loaded,
    lang,
    sceneCount: SCENE_IDS.length,
  });

  const { scrollToHash } = useSceneDetent({
    loaded,
    locked: Boolean(selectedProject),
    sceneCount: SCENE_IDS.length,
  });

  const handleNavigate = useCallback(
    (hash, opts = {}) => {
      const cleanId = String(hash || "").replace(/^#/, "");
      const validId = SCENE_IDS.includes(cleanId) ? cleanId : SCENE_IDS[0];
      const normalizedHash = `#${validId}`;

      if (orbitStepRef.current % 2 === 1) {
        handleCloseProject();
      }
      if (!opts.fromHistory && window.location.hash !== normalizedHash) {
        window.history.pushState(null, "", normalizedHash);
      }
      scrollToHash(normalizedHash, SCENE_IDS, opts);
    },
    [handleCloseProject, scrollToHash]
  );

  // Apply initial deep-link #hash on mount (or default to #home)
  useEffect(() => {
    const rawHash = initialHashRef.current;
    const cleanId = String(rawHash || "").replace(/^#/, "");
    if (SCENE_IDS.includes(cleanId)) {
      scrollToHash(`#${cleanId}`, SCENE_IDS, { immediate: true });
    } else if (!window.location.hash) {
      window.history.replaceState(null, "", `#${SCENE_IDS[0]}`);
    }
  }, [scrollToHash]);

  // Keep URL #session hash synced in real time as user scrolls across scenes
  useEffect(() => {
    activeSceneRef.current = activeScene;
    if (!loaded || scrollTelemetry.isProgrammatic) return;
    const targetId = SCENE_IDS[activeScene] || SCENE_IDS[0];
    const nextHash = `#${targetId}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, [activeScene, loaded]);

  // Support Browser Back/Forward and manual URL #hash changes
  useEffect(() => {
    const onUrlHashSync = () => {
      const cleanId = String(window.location.hash || "").replace(/^#/, "");
      const idx = SCENE_IDS.indexOf(cleanId);
      if (idx >= 0 && idx !== activeSceneRef.current) {
        handleNavigate(`#${cleanId}`, { fromHistory: true });
      }
    };
    window.addEventListener("hashchange", onUrlHashSync);
    window.addEventListener("popstate", onUrlHashSync);
    return () => {
      window.removeEventListener("hashchange", onUrlHashSync);
      window.removeEventListener("popstate", onUrlHashSync);
    };
  }, [handleNavigate]);

  const handleCanvasReady = useCallback(() => setCanvasReady(true), []);
  const handleRevealStart = useCallback(() => {
    const cleanId = String(initialHashRef.current || "").replace(/^#/, "");
    if (SCENE_IDS.includes(cleanId)) {
      scrollToHash(`#${cleanId}`, SCENE_IDS, { immediate: true });
    }
    setLoaded(true);
  }, [scrollToHash]);
  const handleBootComplete = useCallback(() => {
    setLoaderGone(true);
    ScrollTrigger.refresh();
  }, []);

  const totalTrackVh = 100 + (SCENE_IDS.length - 1) * SCENE_STEP_VH;

  return (
    <div className="usta-root">
      <MagneticCursor />

      {!loaderGone && (
        <BootSequenceLoader
          ready={canvasReady}
          wordmark={meta.wordmark}
          hud={hud}
          onRevealStart={handleRevealStart}
          onComplete={handleBootComplete}
        />
      )}

      <CosmicParticleCanvas
        introActive={loaded}
        onReady={handleCanvasReady}
      />

      <SiteHeader loaded={loaded} onNavigate={handleNavigate} />

      <main ref={stageRef} className="agency-viewport">
        <HeroSection
          active={loaded && activeScene === 0}
          onNavigate={handleNavigate}
        />
        <ManifestoSection />
        <AboutSection active={loaded && activeScene === 2} />
        <SolutionsSection
          active={loaded && activeScene === 3}
          onSelectProject={handleSelectProject}
        />
        <ExpertiseSection active={loaded && activeScene === 4} />
        <JourneySection active={loaded && activeScene === 5} />
        <ContactSection />
      </main>

      <StageTimelineHud
        sceneIds={SCENE_IDS}
        activeScene={activeScene}
        progress={progress}
        loaded={loaded}
        onSelectScene={handleNavigate}
      />

      <div
        id="scroll-track"
        className="scroll-track"
        style={{ height: `${totalTrackVh}vh` }}
        aria-hidden="true"
      >
        {SCENE_IDS.map((id, idx) => (
          <div
            key={id}
            id={id}
            className="scroll-anchor"
            style={{ top: `${idx * SCENE_STEP_VH}vh` }}
          />
        ))}
      </div>

      <ProjectDetailDrawer
        project={selectedProject}
        closing={inspectClosing}
        onClose={handleCloseProject}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <CosmicPortfolioShell />
    </LanguageProvider>
  );
}
