import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import gsap from "gsap";
import { scrollTelemetry } from "../common/motion/scrollVelocityStore";
import { loadRustComputeEngine } from "../wasm/rustComputeEngine";
import {
  PARTICLE_VERTEX_SHADER,
  PARTICLE_FRAGMENT_SHADER,
  createPixelMatrixPass,
  createGlowTexture,
} from "./particleShaders";
import {
  createAgencyPostFxPass,
  createHyperspaceWarp,
} from "./postFxPass";
import { createNeutronStarSystem } from "./neutronStarMesh";

export default function CosmicParticleCanvas({ introActive = false, onReady }) {
  const mountRef = useRef(null);
  const introTlRef = useRef(null);
  const introActiveRef = useRef(introActive);
  introActiveRef.current = introActive;

  useEffect(() => {
    if (introActive && introTlRef.current) {
      introTlRef.current.play(0);
    }
  }, [introActive]);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return undefined;

    let cancelled = false;
    let cleanupScene = null;

    loadRustComputeEngine().then((wasm) => {
      if (cancelled || !mountRef.current) return;

      let isMobile = window.innerWidth <= 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const particleCount = isMobile ? 21000 : 30000;
      const starCount = isMobile ? 1600 : 2800;
      const streakCount = isMobile ? 480 : 920;

      // Generate all 150,000+ 3D point-cloud shapes, fbm3 terrain & shuffles in Rust Wasm
      const bufs = wasm.initCosmicBuffers(particleCount, starCount, streakCount);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        200
      );
      camera.rotation.order = "YXZ";
      camera.position.set(0, 0, introActiveRef.current ? 12 : 56);
      scene.add(camera);

      const warp = createHyperspaceWarp(streakCount, bufs.streakColors, wasm);
      camera.add(warp.lines);

      const renderer = new THREE.WebGLRenderer({
        antialias: dpr < 2,
        powerPreference: "high-performance",
        alpha: false,
      });
      renderer.setClearColor(0x000000, 1);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(dpr);
      mountEl.appendChild(renderer.domElement);

      const composer = new EffectComposer(renderer);
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.setPixelRatio(dpr);
      composer.addPass(new RenderPass(scene, camera));

      const matrixPass = new ShaderPass(createPixelMatrixPass());
      matrixPass.uniforms.dpr.value = dpr;
      composer.addPass(matrixPass);

      const postFxPass = new ShaderPass(createAgencyPostFxPass());
      composer.addPass(postFxPass);

      const updateMatrixGrid = () => {
        const w = window.innerWidth;
        matrixPass.uniforms.uResolution.value.set(w, window.innerHeight);
        matrixPass.uniforms.uSize.value =
          w < 540 ? 48 : w < 768 ? 90 : w < 1024 ? 140 : w < 1440 ? 210 : 280;
      };
      updateMatrixGrid();

      const initIntroVal = introActiveRef.current ? 1 : 0;
      matrixPass.uniforms.uIntro.value = initIntroVal;

      const sharedUniforms = {
        uOpacity: { value: isMobile ? 0.92 : 1.0 },
        uProgress: { value: 0 },
        uVelocity: { value: 0 },
        uIntro: { value: initIntroVal },
        uTime: { value: 0 },
        uDpr: { value: dpr },
        uCursor: { value: new THREE.Vector2(0, 0) },
        uColorA: { value: new THREE.Color("#f48c18") },
        uColorD: { value: new THREE.Color("#4089dd") },
      };

      // 1. Deep-Space Starfield (Rust-generated buffers)
      const starGeom = new THREE.BufferGeometry();
      const spAttr = new THREE.BufferAttribute(bufs.starPos, 3);
      starGeom.setAttribute("position", spAttr);
      starGeom.setAttribute("position2", spAttr);
      starGeom.setAttribute("position3", spAttr);
      starGeom.setAttribute("position4", spAttr);
      starGeom.setAttribute("position5", spAttr);
      starGeom.setAttribute("normal", new THREE.BufferAttribute(bufs.starNorm, 3));
      starGeom.setAttribute("opacity", new THREE.BufferAttribute(bufs.starOpacity, 1));
      starGeom.setAttribute("color", new THREE.BufferAttribute(bufs.starColor, 3));
      starGeom.setAttribute("scale", new THREE.BufferAttribute(bufs.starScale, 1));

      const starMat = new THREE.ShaderMaterial({
        uniforms: {
          ...sharedUniforms,
          uProgress: { value: 0 },
          uIsStarfield: { value: 1.0 },
        },
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true,
        transparent: true,
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
      });
      const starPoints = new THREE.Points(starGeom, starMat);
      starPoints.position.set(0, 0, 12);
      starPoints.frustumCulled = false;
      scene.add(starPoints);

      // 1b. 180-Degree Opposite-Hemisphere 3D Neutron Star Pulsar
      const neutronStar = createNeutronStarSystem(bufs, dpr);
      neutronStar.syncLayout(window.innerWidth, window.innerHeight);
      scene.add(neutronStar.root);

      // 2. Main 30,000-Particle Morphing Sculpture (Rust-generated 5 shapes)
      const mainGeom = new THREE.BufferGeometry();
      mainGeom.setAttribute("position", new THREE.BufferAttribute(bufs.p1, 3));
      mainGeom.setAttribute("position2", new THREE.BufferAttribute(bufs.p2, 3));
      mainGeom.setAttribute("position3", new THREE.BufferAttribute(bufs.p3, 3));
      mainGeom.setAttribute("position4", new THREE.BufferAttribute(bufs.p4, 3));
      mainGeom.setAttribute("position5", new THREE.BufferAttribute(bufs.p5, 3));
      mainGeom.setAttribute("normal", new THREE.BufferAttribute(bufs.normals, 3));
      mainGeom.setAttribute("opacity", new THREE.BufferAttribute(bufs.opacities, 1));
      mainGeom.setAttribute("color", new THREE.BufferAttribute(bufs.colors, 3));
      mainGeom.setAttribute("scale", new THREE.BufferAttribute(bufs.scales, 1));

      const mainMat = new THREE.ShaderMaterial({
        uniforms: {
          ...sharedUniforms,
          uIsStarfield: { value: 0.0 },
        },
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: true,
        transparent: true,
        vertexShader: PARTICLE_VERTEX_SHADER,
        fragmentShader: PARTICLE_FRAGMENT_SHADER,
      });

      const morphCloud = new THREE.Points(mainGeom, mainMat);
      const factor = isMobile ? 0.45 : 1.0;
      morphCloud.position.set(3.5 * factor, 0.15 * factor, 0);
      scene.add(morphCloud);

      // 3. Cursor Glow Halo
      const rayPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      rayPlane.position.z = 1;
      scene.add(rayPlane);

      const glowTex = createGlowTexture();
      const glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          opacity: isMobile ? 0 : 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glowSprite.scale.setScalar(4.5);
      scene.add(glowSprite);

      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2(0.25, 0.05);
      const onPointerMove = (e) => {
        pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      // 4. Intro Camera Warp + Fail-Safe Recovery
      const introTl = gsap.timeline({ paused: true });
      introTl.to(
        [sharedUniforms.uIntro, matrixPass.uniforms.uIntro],
        { value: 1, duration: 2.3, ease: "power4.out" },
        0
      );
      introTl.to(
        camera.position,
        { z: 12, duration: 2.5, ease: "power4.out" },
        0.06
      );
      introTlRef.current = introTl;
      if (introActiveRef.current) {
        introTl.progress(1);
      }

      if (onReady) onReady();

      // WebGL Context Loss & Restore resilience
      let contextLost = false;
      const domCanvas = renderer.domElement;
      const onContextLost = (e) => {
        e.preventDefault();
        contextLost = true;
      };
      const onContextRestored = () => {
        contextLost = false;
        composer.setSize(window.innerWidth, window.innerHeight);
      };
      domCanvas.addEventListener("webglcontextlost", onContextLost);
      domCanvas.addEventListener("webglcontextrestored", onContextRestored);

      // 5. Rust-Powered 60fps Render Loop
      const clock = new THREE.Clock();
      let rafId = 0;
      const hitVec = new THREE.Vector2();
      const targetSpritePos = new THREE.Vector3();

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        if (contextLost || document.hidden) return;

        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        // Watchdog: guarantee uIntro never stays stuck at 0 once loaded
        if (
          introActiveRef.current &&
          sharedUniforms.uIntro.value < 0.999 &&
          !introTl.isActive()
        ) {
          const nextIntro = Math.min(1, sharedUniforms.uIntro.value + dt * 1.4);
          sharedUniforms.uIntro.value = nextIntro;
          matrixPass.uniforms.uIntro.value = nextIntro;
          camera.position.z = THREE.MathUtils.lerp(camera.position.z, 12, Math.min(1, dt * 4));
        }

        const liveAspect = window.innerWidth / Math.max(1, window.innerHeight);
        const out = wasm.stepCosmicStage(
          dt,
          elapsed,
          scrollTelemetry.sceneFloat || 0,
          scrollTelemetry.smoothedVelocity || 0,
          scrollTelemetry.transitionWave || 0,
          scrollTelemetry.cutFlash || 0,
          camera.position.z,
          pointerNdc.x,
          pointerNdc.y,
          liveAspect
        );

        const inspectYaw = scrollTelemetry.inspectYaw || 0;
        const inspectSpinVel = scrollTelemetry.inspectSpinVel || 0;
        const inspectOpen = scrollTelemetry.inspectOpenProgress || 0;
        const whipBoost = Math.min(1, Math.abs(inspectSpinVel) * 0.19);

        sharedUniforms.uTime.value = elapsed;
        sharedUniforms.uProgress.value = out[0];
        morphCloud.position.set(out[1], out[2], out[3]);
        morphCloud.scale.setScalar(out[16] || 1);
        starPoints.rotation.x = out[4];
        starPoints.rotation.y = out[5];
        sharedUniforms.uVelocity.value = out[6];

        warp.update(dt, out[7]);

        postFxPass.uniforms.uZoom.value = out[8];
        postFxPass.uniforms.uPanX.value = THREE.MathUtils.clamp(
          inspectSpinVel * 0.011,
          -0.065,
          0.065
        );
        postFxPass.uniforms.uCA.value = out[9] + whipBoost * 0.0042;
        postFxPass.uniforms.uGl.value = Math.max(out[10], whipBoost * 0.08);
        postFxPass.uniforms.uFlash.value = out[11] + whipBoost * 0.035;
        postFxPass.uniforms.uSeed.value = out[12] + whipBoost * 1.4;
        postFxPass.uniforms.uTime.value = elapsed;
        matrixPass.uniforms.uTime.value = elapsed;

        const driftScale = 1 - inspectOpen * 0.65;
        camera.position.x = out[13] * driftScale;
        camera.position.y = out[14] * driftScale;
        camera.rotation.y = -inspectYaw;
        camera.rotation.z = -inspectSpinVel * 0.022;

        morphCloud.rotation.y = out[15];
        morphCloud.rotation.z = Math.sin(-elapsed * 0.38) * 0.12;
        neutronStar.update(elapsed, inspectOpen, whipBoost);

        const frontHemi = Math.max(0, Math.cos(inspectYaw));
        glowSprite.material.opacity = (isMobile ? 0 : 0.14) * frontHemi;
        if (frontHemi > 0.25) {
          raycaster.setFromCamera(pointerNdc, camera);
          const hit = raycaster.intersectObject(rayPlane)[0];
          if (hit) {
            hitVec.set(hit.point.x, hit.point.y);
            sharedUniforms.uCursor.value.lerp(hitVec, Math.min(1, dt * 5));
            if (!isMobile) {
              targetSpritePos.set(hit.point.x, hit.point.y, 1);
              glowSprite.position.lerp(targetSpritePos, Math.min(1, dt * 6));
            }
          }
        }

        composer.render();
      };
      animate();

      const onResize = () => {
        const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
        isMobile = window.innerWidth <= 768;
        sharedUniforms.uOpacity.value = isMobile ? 0.88 : 1.0;
        sharedUniforms.uDpr.value = nextDpr;
        matrixPass.uniforms.dpr.value = nextDpr;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        neutronStar.syncLayout(window.innerWidth, window.innerHeight);
        neutronStar.update(clock.getElapsedTime(), scrollTelemetry.inspectOpenProgress || 0, 0, nextDpr);
        renderer.setPixelRatio(nextDpr);
        renderer.setSize(window.innerWidth, window.innerHeight);
        composer.setPixelRatio(nextDpr);
        composer.setSize(window.innerWidth, window.innerHeight);
        updateMatrixGrid();
      };
      window.addEventListener("resize", onResize);

      cleanupScene = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        domCanvas.removeEventListener("webglcontextlost", onContextLost);
        domCanvas.removeEventListener("webglcontextrestored", onContextRestored);
        introTl.kill();
        introTlRef.current = null;
        starGeom.dispose();
        starMat.dispose();
        mainGeom.dispose();
        mainMat.dispose();
        neutronStar.dispose();
        warp.dispose();
        glowTex.dispose();
        composer.dispose();
        renderer.dispose();
        if (domCanvas.parentNode === mountEl) {
          mountEl.removeChild(domCanvas);
        }
      };
    });

    return () => {
      cancelled = true;
      if (cleanupScene) cleanupScene();
    };
  }, [onReady]);

  return (
    <div ref={mountRef} className="cosmic-webgl-layer" aria-hidden="true" />
  );
}
