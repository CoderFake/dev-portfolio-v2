import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { scrollTelemetry } from "../common/motion/scrollVelocityStore";
import { loadRustComputeEngine } from "../wasm/rustComputeEngine";
import {
  createProjectPosterTexture,
  updateProjectPosterTexture,
} from "./spiralCardTexture";
import {
  FLOATS_PER_CARD,
  FRAGMENT_SHADER,
  SEG_X,
  SEG_Y,
  SLOT_COUNT,
  SPIRAL_PITCH,
  SPIRAL_RX,
  SPIRAL_RZ,
  STEP_ANGLE,
  VERTEX_SHADER,
  bindSpiralInteractions,
  syncSpiralInspectCamera,
} from "./spiralHelixMath";

/**
 * True Three.js WebGL + Rust Wasm Multi-Turn 3D Helical Spiral Ribbon:
 * - Persistent single WebGLRenderer (never re-allocated on filter/language switches)
 * - Per-frame 18-card 3D helical + upward S-wave mesh deformation computed in Rust Wasm
 */
export default function CurvedProjectRibbon({
  sectionRef,
  items = [],
  stepSignal = 0,
  filterKey = "all",
  onSelectProject,
  onActiveSlotChange,
}) {
  const mountRef = useRef(null);
  const slotsRef = useRef([]);
  const texturesRef = useRef([]);
  const onSelectRef = useRef(onSelectProject);
  const onSlotChangeRef = useRef(onActiveSlotChange);
  const prevStepRef = useRef(stepSignal);
  const mountedFilterRef = useRef(false);

  onSelectRef.current = onSelectProject;
  onSlotChangeRef.current = onActiveSlotChange;

  const spiralSlots = useMemo(() => {
    if (!items.length) return [];
    const list = [];
    for (let i = 0; i < SLOT_COUNT; i++) {
      const projIdx = i % items.length;
      list.push({
        project: items[projIdx],
        serial: projIdx + 1,
        theme: i % 6,
      });
    }
    return list;
  }, [items]);

  slotsRef.current = spiralSlots;

  // Update existing CanvasTextures in-place without recreating WebGLRenderer
  useEffect(() => {
    const texList = texturesRef.current;
    if (!texList.length || !spiralSlots.length) return;
    for (let i = 0; i < SLOT_COUNT; i++) {
      const slot = spiralSlots[i];
      if (texList[i] && slot) {
        updateProjectPosterTexture(texList[i], slot.project, slot.serial, slot.theme);
      }
    }
  }, [spiralSlots]);

  const animRef = useRef({
    alpha: 0,
    revealSpan: 0.04,
    coilScale: 0.78,
    camZ: 8.15,
    introSpin: 3.4,
    introLift: -0.72,
    introTilt: -0.14,
    downScroll: 0,
    baseOrbit: 0,
    dragVel: 0,
    isDragging: false,
    hoveredMeshIdx: -1,
    running: false,
  });

  useEffect(() => {
    const delta = stepSignal - prevStepRef.current;
    prevStepRef.current = stepSignal;
    if (!delta) return;
    gsap.to(animRef.current, {
      baseOrbit: animRef.current.baseOrbit - delta * STEP_ANGLE,
      duration: 0.72,
      ease: "expo.out",
    });
  }, [stepSignal]);

  useEffect(() => {
    if (!mountedFilterRef.current) {
      mountedFilterRef.current = true;
      return;
    }
    const st = animRef.current;
    if (!st.running) return;
    gsap.killTweensOf(st, "introSpin,coilScale");
    gsap.fromTo(
      st,
      { introSpin: 1.65, coilScale: 0.88 },
      { introSpin: 0, coilScale: 1, duration: 1.4, ease: "power3.out" }
    );
  }, [filterKey]);

  useEffect(() => {
    const sec = sectionRef?.current;
    if (!sec) return undefined;

    const handleCmd = (ev) => {
      const { action, reducedMotion } = ev.detail || {};
      const st = animRef.current;
      const uNow = scrollTelemetry.sceneFloat;
      gsap.killTweensOf(st);

      if (reducedMotion) {
        st.alpha = 1;
        st.revealSpan = 1;
        st.coilScale = 1;
        st.camZ = 9.45;
        st.introSpin = 0;
        st.introLift = 0;
        st.introTilt = -0.075;
        st.running = true;
        return;
      }

      if ((action === "reset" || action === "enter") && uNow > 3.16) {
        st.alpha = 1;
        st.revealSpan = 1;
        st.coilScale = 1;
        st.camZ = 9.45;
        st.introSpin = 0;
        st.introLift = 0;
        st.introTilt = -0.075;
        st.running = true;
        return;
      }

      if (action === "reset") {
        if (uNow > 2.98 || st.downScroll > 0.002) return;
        st.alpha = 0;
        st.revealSpan = 0.04;
        st.coilScale = 0.78;
        st.camZ = 8.15;
        st.introSpin = 3.4;
        st.introLift = -0.72;
        st.introTilt = -0.14;
        st.dragVel = 0;
        st.running = false;
      } else if (action === "enter") {
        st.alpha = 0;
        st.revealSpan = 0.04;
        st.coilScale = 0.78;
        st.camZ = 8.15;
        st.introSpin = 3.4;
        st.introLift = -0.72;
        st.introTilt = -0.14;
        st.dragVel = 0;
        st.running = true;

        gsap.to(st, { alpha: 1, duration: 0.45, ease: "power2.out" });
        gsap.to(st, { revealSpan: 1, duration: 2.6, ease: "power2.inOut" });
        gsap.to(st, { introSpin: 0, duration: 3.8, ease: "power3.out" });
        gsap.to(st, {
          coilScale: 1,
          camZ: 9.45,
          introLift: 0,
          introTilt: -0.075,
          duration: 3.0,
          delay: 0.25,
          ease: "power3.out",
        });
      } else if (action === "exit") {
        if (uNow > 2.95) {
          st.running = true;
          gsap.to(st, {
            alpha: 1,
            revealSpan: 1,
            coilScale: 1,
            camZ: 9.45,
            introSpin: 0,
            introLift: 0,
            introTilt: -0.075,
            duration: 0.35,
            ease: "power2.out",
          });
        } else {
          gsap.to(st, {
            alpha: 0,
            coilScale: 0.88,
            introLift: 1.75,
            introSpin: -2.1,
            duration: 0.56,
            ease: "power2.in",
            onComplete: () => {
              st.running = false;
            },
          });
        }
      }
    };

    sec.addEventListener("kiro:ribbon-cmd", handleCmd);
    return () => sec.removeEventListener("kiro:ribbon-cmd", handleCmd);
  }, [sectionRef]);

  // Persistent Single-Mount Three.js + Rust Wasm Spiral Engine
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let cleanupFn = null;

    loadRustComputeEngine().then((wasm) => {
      if (cancelled || !mountRef.current) return;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 60);
      camera.position.set(0, 0, 9.45);

      const spiralGroup = new THREE.Group();
      spiralGroup.position.set(0, -0.6, 0);
      spiralGroup.rotation.set(0.16, 0, -0.075);
      scene.add(spiralGroup);

      const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const meshes = [];
      const textures = [];
      const initSlots = slotsRef.current;

      for (let idx = 0; idx < SLOT_COUNT; idx++) {
        const slot = initSlots[idx] || { project: {}, serial: idx + 1, theme: idx % 6 };
        const tex = createProjectPosterTexture(
          slot.project,
          slot.serial,
          slot.theme,
          maxAniso
        );
        textures.push(tex);

        const geo = new THREE.PlaneGeometry(1, 1, SEG_X, SEG_Y);
        geo.boundingSphere = new THREE.Sphere();
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          uniforms: {
            uMap: { value: tex },
            uAlpha: { value: 0 },
            uHover: { value: 0 },
            uGroupY: { value: -0.55 },
            uClimbFade: { value: 0 },
            uCamZ: { value: 9.45 },
            uSphereRadius: { value: 1.16 },
          },
          side: THREE.DoubleSide,
          transparent: true,
          depthTest: true,
          depthWrite: true,
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { slotIndex: idx };
        spiralGroup.add(mesh);
        meshes.push(mesh);
      }
      texturesRef.current = textures;

      const syncSize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.fov = w < 768 ? 52 : 40;
        camera.updateProjectionMatrix();
      };
      syncSize();
      window.addEventListener("resize", syncSize);

      const domEl = renderer.domElement;
      let contextLost = false;
      const onContextLost = (e) => {
        e.preventDefault();
        contextLost = true;
      };
      const onContextRestored = () => {
        contextLost = false;
        syncSize();
      };
      domEl.addEventListener("webglcontextlost", onContextLost);
      domEl.addEventListener("webglcontextrestored", onContextRestored);

      const unbindInteractions = bindSpiralInteractions({
        domEl,
        camera,
        meshes,
        slotsRef,
        animRef,
        onSelectRef,
      });

      let rafId = 0;
      let lastTime = performance.now();
      let lastSerial = -1;

      const tick = (now) => {
        rafId = requestAnimationFrame(tick);
        if (contextLost || document.hidden) return;

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const st = animRef.current;
        const u = scrollTelemetry.sceneFloat;
        const secEl = sectionRef?.current;
        const targetDown =
          u >= 3.45 ? 1 : u > 3.01 ? Math.min(1, (u - 3.01) / 0.44) : 0;

        const chase = targetDown > st.downScroll ? 9.5 : 10.5;
        st.downScroll += (targetDown - st.downScroll) * Math.min(1, dt * chase);
        if (Math.abs(targetDown - st.downScroll) < 0.002) {
          st.downScroll = targetDown;
        }

        const inDownSnake =
          (u > 3.01 || st.downScroll > 0.002) && st.downScroll < 0.992 && u < 3.47;
        if (secEl) {
          secEl.dataset.spiralSnaking = inDownSnake ? "1" : "0";
        }

        if (inDownSnake) {
          st.running = true;
          st.alpha = Math.max(st.alpha, 1);
          st.revealSpan = 1;
        }

        let stageAlpha = 1;
        if (u > 3.22) {
          stageAlpha = Math.max(0, Math.min(1, 1 - (u - 3.22) / 0.21));
        } else if (u < 2.96 && secEl?.dataset?.stageDeparting === "1") {
          stageAlpha = Math.max(0, Math.min(1, 1 - (2.96 - u) / 0.35));
        }

        if (
          stageAlpha <= 0.002 ||
          st.downScroll >= 0.992 ||
          (!st.running && st.alpha <= 0.002 && !inDownSnake)
        ) {
          if (u >= 3.45 || (u <= 2.55 && secEl?.dataset?.stageState !== "entered")) {
            st.running = false;
            if (secEl && u >= 3.47) secEl.style.visibility = "hidden";
          }
          domEl.style.opacity = "0";
          domEl.style.pointerEvents = "none";
          return;
        }

        domEl.style.opacity = stageAlpha < 0.999 ? stageAlpha.toFixed(3) : "1";
        spiralGroup.visible = syncSpiralInspectCamera(camera, domEl, st);

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!st.isDragging && st.downScroll < 0.006) {
          const autoFlow = reduced ? 0 : st.hoveredMeshIdx >= 0 ? -0.06 : -0.22;
          st.baseOrbit += (autoFlow + st.dragVel) * dt;
          st.dragVel *= Math.pow(0.05, dt);
        }

        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const aspect = w / Math.max(1, h);
        const mobileScale = aspect >= 1.0 ? 1 : Math.min(1, Math.max(0.61, aspect * 1.32));
        const camZNow = st.camZ + (w < 768 ? 1.05 : 0);
        camera.position.z = camZNow;
        const groupY = (aspect < 0.92 ? -0.79 : -0.6) + st.introLift;
        const halfH = camZNow * Math.tan((camera.fov * Math.PI) / 360);
        const s3Scale = aspect >= 1.15 ? 1.24 : Math.min(1.24, Math.max(0.47, aspect * 1.04));
        const sphereRad = ((3.58 * s3Scale) / 6.9282) * halfH * (1 - st.downScroll * 0.65);
        spiralGroup.position.y = groupY;
        spiralGroup.rotation.set(
          0.16 * (1 - st.downScroll * 0.45),
          0,
          st.introTilt * (1 - st.downScroll * 0.5)
        );

        const rx = SPIRAL_RX * st.coilScale * mobileScale;
        const rz = SPIRAL_RZ * st.coilScale * mobileScale;
        const pitch = SPIRAL_PITCH * (w < 768 ? 0.85 : 1);
        const totalOrbit = st.baseOrbit + st.introSpin;
        const climbFade = Math.min(1, st.downScroll / 0.12);

        // Execute all 18-card helical + S-wave vertex deformations & bounds in Rust Wasm
        const batch = wasm.deformSpiralBatch(
          dt,
          totalOrbit,
          st.revealSpan,
          st.alpha,
          rx,
          rz,
          pitch,
          st.downScroll,
          st.hoveredMeshIdx
        );

        for (let i = 0; i < meshes.length; i++) {
          const mesh = meshes[i];
          const vis = batch.meta[i * 3] > 0.5;
          mesh.visible = vis;
          if (!vis) continue;

          const posAttr = mesh.geometry.attributes.position;
          posAttr.array.set(
            batch.verts.subarray(i * FLOATS_PER_CARD, (i + 1) * FLOATS_PER_CARD)
          );
          posAttr.needsUpdate = true;

          const b4 = i * 4;
          mesh.geometry.boundingSphere.center.set(
            batch.bounds[b4],
            batch.bounds[b4 + 1],
            batch.bounds[b4 + 2]
          );
          mesh.geometry.boundingSphere.radius = batch.bounds[b4 + 3];

          mesh.material.uniforms.uAlpha.value = batch.meta[i * 3 + 1];
          mesh.material.uniforms.uHover.value = batch.meta[i * 3 + 2];
          mesh.material.uniforms.uGroupY.value = groupY;
          mesh.material.uniforms.uClimbFade.value = climbFade;
          mesh.material.uniforms.uCamZ.value = camZNow;
          mesh.material.uniforms.uSphereRadius.value = sphereRad;
        }

        renderer.render(scene, camera);

        const frontSerial = slotsRef.current[batch.frontIdx]?.serial || 1;
        if (frontSerial !== lastSerial) {
          lastSerial = frontSerial;
          onSlotChangeRef.current?.(frontSerial);
        }
      };

      rafId = requestAnimationFrame(tick);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", syncSize);
        domEl.removeEventListener("webglcontextlost", onContextLost);
        domEl.removeEventListener("webglcontextrestored", onContextRestored);
        unbindInteractions();
        texturesRef.current = [];
        meshes.forEach((m) => {
          m.geometry.dispose();
          m.material.dispose();
        });
        textures.forEach((t) => t.dispose());
        renderer.dispose();
        if (domEl.parentNode === container) {
          container.removeChild(domEl);
        }
      };
    });

    return () => {
      cancelled = true;
      if (cleanupFn) cleanupFn();
    };
  }, [sectionRef]);

  return <div ref={mountRef} className="spiral-webgl-stage" />;
}
