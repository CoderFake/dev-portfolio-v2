import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { loadRustComputeEngine } from "../wasm/rustComputeEngine";
import {
  buildManifestoStageData,
  MF_CAM_FOV,
  MF_CAM_Z,
} from "./manifestoGlyphAtlas";

const MAX_GLYPHS = 256;

const GLYPH_VERT = /* glsl */ `
attribute vec4 aUvRect;
attribute vec2 aQuadSize;
attribute vec3 aPosePos;
attribute vec3 aPoseRot;
attribute vec4 aPoseMeta;

varying vec2 vLocalUv;
varying vec4 vUvRect;
varying float vAlpha;
varying float vChroma;
varying float vGlow;

mat3 rotXYZ(vec3 r) {
  float cx = cos(r.x), sx = sin(r.x);
  float cy = cos(r.y), sy = sin(r.y);
  float cz = cos(r.z), sz = sin(r.z);
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
  mat3 ry = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
  mat3 rz = mat3(cz, sz, 0.0, -sz, cz, 0.0, 0.0, 0.0, 1.0);
  return ry * rx * rz;
}

void main() {
  vLocalUv = uv;
  vUvRect = aUvRect;
  vAlpha = aPoseMeta.y;
  vChroma = aPoseMeta.z;
  vGlow = aPoseMeta.w;

  vec3 local = vec3(position.xy * aQuadSize * aPoseMeta.x, 0.0);
  vec3 world = rotXYZ(aPoseRot) * local + aPosePos;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}
`;

const GLYPH_FRAG = /* glsl */ `
uniform sampler2D uAtlas;
uniform float uTime;

varying vec2 vLocalUv;
varying vec4 vUvRect;
varying float vAlpha;
varying float vChroma;
varying float vGlow;

vec4 sampleCell(vec2 luv) {
  vec2 cuv = clamp(luv, vec2(0.005), vec2(0.995));
  vec2 atlasUv = vec2(
    mix(vUvRect.x, vUvRect.z, cuv.x),
    mix(vUvRect.y, vUvRect.w, cuv.y)
  );
  return texture2D(uAtlas, atlasUv);
}

void main() {
  if (vAlpha <= 0.004) discard;

  float shift = vChroma * 0.062;
  vec4 cMid = sampleCell(vLocalUv);
  vec4 cR = sampleCell(vLocalUv + vec2(shift, shift * 0.16));
  vec4 cB = sampleCell(vLocalUv - vec2(shift, -shift * 0.16));

  vec3 col = vec3(cR.r, cMid.g, cB.b);
  float a = max(cMid.a, max(cR.a, cB.a) * (0.52 + 0.48 * (1.0 - vChroma)));
  if (a <= 0.006) discard;

  col += vec3(0.45, 0.82, 1.0) * (vGlow * 0.36 * a);
  float sweep = fract(uTime * 0.20);
  float sheen = smoothstep(0.16, 0.0, abs((vLocalUv.x * 0.7 + vLocalUv.y * 0.3) - sweep));
  col += vec3(1.0, 0.94, 0.80) * (sheen * 0.11 * (0.3 + vGlow) * cMid.a);

  gl_FragColor = vec4(min(col, vec3(1.0)), a * vAlpha);
}
`;

const SPARK_VERT = /* glsl */ `
attribute vec4 aColor;
uniform float uDpr;
varying vec4 vColor;

void main() {
  vColor = aColor;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(32.0 / max(0.85, -mvPos.z), 1.4, 10.5) * uDpr;
  gl_Position = projectionMatrix * mvPos;
}
`;

const SPARK_FRAG = /* glsl */ `
varying vec4 vColor;

void main() {
  if (vColor.a <= 0.004) discard;
  float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
  if (d >= 1.0) discard;
  float mask = pow(1.0 - d, 2.1);
  gl_FragColor = vec4(vColor.rgb, vColor.a * mask);
}
`;

/**
 * Pure WebGL + Rust Wasm 3D Typography Stage for Scene 01 (Manifesto).
 * Eliminates CSS perspective clipping completely while running 60fps Hooke's Law springs.
 */
export default function ManifestoWebglStage({ sectionRef, mf }) {
  const hostRef = useRef(null);
  const mfKey = `${mf.row1Solid}|${mf.row2Solid}|${mf.kpiGoldTitle}|${mf.kpiCyanTitle}`;

  useEffect(() => {
    const host = hostRef.current;
    const sec = sectionRef?.current;
    if (!host || !sec) return undefined;

    let disposed = false;
    let rafId = 0;
    let wasmEngine = null;
    let glyphCount = 0;
    let currentAtlasTex = null;
    let rebuildTimer = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const initW = Math.max(320, host.clientWidth || window.innerWidth);
    const initH = Math.max(320, host.clientHeight || window.innerHeight);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH, false);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(MF_CAM_FOV, initW / initH, 0.08, 60);
    camera.position.set(0, 0, MF_CAM_Z);

    // 1. Relativistic Vortex & Starlight Sparks (1,400 points driven by Rust)
    const sparkCount = 1400;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPosAttr = new THREE.BufferAttribute(new Float32Array(sparkCount * 3), 3);
    const sparkColAttr = new THREE.BufferAttribute(new Float32Array(sparkCount * 4), 4);
    sparkPosAttr.setUsage(THREE.DynamicDrawUsage);
    sparkColAttr.setUsage(THREE.DynamicDrawUsage);
    sparkGeo.setAttribute("position", sparkPosAttr);
    sparkGeo.setAttribute("aColor", sparkColAttr);

    const sparkMat = new THREE.ShaderMaterial({
      uniforms: { uDpr: { value: dpr } },
      vertexShader: SPARK_VERT,
      fragmentShader: SPARK_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    sparkPoints.renderOrder = 1;
    scene.add(sparkPoints);

    // 2. Glowing Row 2 Laser Bar + Center KPI Divider
    const barGeo = new THREE.PlaneGeometry(1, 1);
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x7ce0ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    const laserMesh = new THREE.Mesh(barGeo, laserMat);
    laserMesh.renderOrder = 2;
    scene.add(laserMesh);

    const divMat = new THREE.MeshBasicMaterial({
      color: 0xffb85c,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
    });
    const divMesh = new THREE.Mesh(barGeo, divMat);
    divMesh.position.set(0, -1.32, 0.05);
    divMesh.scale.set(0.022, 1.05, 1);
    divMesh.renderOrder = 2;
    scene.add(divMesh);

    // 3. Instanced 3D Glyph Mesh (Zero-Copy Interleaved Rust Pose Buffer)
    const basePlane = new THREE.PlaneGeometry(1, 1);
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = basePlane.index;
    instGeo.attributes.position = basePlane.attributes.position;
    instGeo.attributes.uv = basePlane.attributes.uv;

    const uvRectAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAX_GLYPHS * 4), 4);
    const quadSizeAttr = new THREE.InstancedBufferAttribute(new Float32Array(MAX_GLYPHS * 2), 2);
    const dynBuf = new THREE.InstancedInterleavedBuffer(new Float32Array(MAX_GLYPHS * 10), 10, 1);
    dynBuf.setUsage(THREE.DynamicDrawUsage);

    instGeo.setAttribute("aUvRect", uvRectAttr);
    instGeo.setAttribute("aQuadSize", quadSizeAttr);
    instGeo.setAttribute("aPosePos", new THREE.InterleavedBufferAttribute(dynBuf, 3, 0));
    instGeo.setAttribute("aPoseRot", new THREE.InterleavedBufferAttribute(dynBuf, 3, 3));
    instGeo.setAttribute("aPoseMeta", new THREE.InterleavedBufferAttribute(dynBuf, 4, 6));
    instGeo.instanceCount = 0;

    const glyphMat = new THREE.ShaderMaterial({
      uniforms: {
        uAtlas: { value: null },
        uTime: { value: 0 },
      },
      vertexShader: GLYPH_VERT,
      fragmentShader: GLYPH_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });

    const glyphMesh = new THREE.Mesh(instGeo, glyphMat);
    glyphMesh.frustumCulled = false;
    glyphMesh.renderOrder = 3;
    scene.add(glyphMesh);

    let laserSpec = { x: 0, y: 0, z: 0.08, w: 4, h: 0.045 };
    const ptr = { wx: 0, wy: 0, active: false };

    const syncStageLayout = async (w, h) => {
      try {
        const [eng, stage] = await Promise.all([
          loadRustComputeEngine(),
          buildManifestoStageData(mf, w, h),
        ]);
        if (disposed) {
          stage.texture.dispose();
          return;
        }
        wasmEngine = eng;
        if (currentAtlasTex) currentAtlasTex.dispose();
        currentAtlasTex = stage.texture;
        glyphMat.uniforms.uAtlas.value = stage.texture;

        glyphCount = Math.min(MAX_GLYPHS, stage.glyphs.length);
        for (let i = 0; i < glyphCount; i++) {
          const g = stage.glyphs[i];
          uvRectAttr.setXYZW(i, g.uvRect[0], g.uvRect[1], g.uvRect[2], g.uvRect[3]);
          quadSizeAttr.setXY(i, g.quadW, g.quadH);
        }
        uvRectAttr.needsUpdate = true;
        quadSizeAttr.needsUpdate = true;
        instGeo.instanceCount = glyphCount;

        if (stage.laserBar) laserSpec = stage.laserBar;
        divMesh.visible = w >= 768;

        eng.commitManifestoGlyphs(stage.restBuffer, glyphCount);
      } catch (err) {
        console.error("[ManifestoWebglStage] Init failed:", err);
      }
    };

    syncStageLayout(initW, initH);

    const screenToWorldZ0 = (clientX, clientY) => {
      const rect = host.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return { wx: 0, wy: 0 };
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      const halfH = MF_CAM_Z * Math.tan((MF_CAM_FOV * Math.PI) / 360);
      const halfW = halfH * camera.aspect;
      return { wx: ndcX * halfW, wy: ndcY * halfH };
    };

    const onPointerMove = (ev) => {
      const wPos = screenToWorldZ0(ev.clientX, ev.clientY);
      ptr.wx = wPos.wx;
      ptr.wy = wPos.wy;
      ptr.active = true;
    };
    const onPointerLeave = () => {
      ptr.active = false;
    };
    const onClickStage = (ev) => {
      if (ev.target.closest("button")) return;
      const wPos = screenToWorldZ0(ev.clientX, ev.clientY);
      if (wasmEngine) wasmEngine.triggerManifestoShockwave(wPos.wx, wPos.wy, 1.15);
    };

    sec.addEventListener("pointermove", onPointerMove, { passive: true });
    sec.addEventListener("pointerleave", onPointerLeave, { passive: true });
    sec.addEventListener("click", onClickStage);

    const onResize = () => {
      if (disposed) return;
      const w = Math.max(320, host.clientWidth || window.innerWidth);
      const h = Math.max(320, host.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(() => syncStageLayout(w, h), 120);
    };
    window.addEventListener("resize", onResize);

    let lastNow = performance.now();
    const tick = (now) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(0.045, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;

      if (sec.style.visibility === "hidden" || !wasmEngine || glyphCount === 0) {
        return;
      }

      if (!sec.__mfAnim) {
        sec.__mfAnim = { seqTime: 0, exitP: 0, running: true, resetReq: false, shockReq: false };
      }
      const anim = sec.__mfAnim;

      if (anim.resetReq) {
        anim.resetReq = false;
        wasmEngine.resetManifestoSim();
      }
      if (anim.shockReq) {
        anim.shockReq = false;
        wasmEngine.triggerManifestoShockwave(0, 0.15, 1.45);
      }
      if (anim.running) {
        anim.seqTime += dt;
      }

      const { glyphOut, sparkPos, sparkCol } = wasmEngine.stepManifesto(
        dt,
        anim.seqTime,
        anim.exitP,
        ptr.wx,
        ptr.wy,
        ptr.active,
        glyphCount
      );

      dynBuf.array.set(glyphOut);
      dynBuf.needsUpdate = true;

      sparkPosAttr.array.set(sparkPos);
      sparkPosAttr.needsUpdate = true;
      sparkColAttr.array.set(sparkCol);
      sparkColAttr.needsUpdate = true;

      const laserProgress = Math.max(0, Math.min(1, (anim.seqTime - 0.86) / 0.58));
      const divProgress = Math.max(0, Math.min(1, (anim.seqTime - 1.12) / 0.50));
      const visFade = Math.max(0, 1 - anim.exitP * 1.4);
      laserMesh.position.set(laserSpec.x, laserSpec.y, laserSpec.z);
      laserMesh.scale.set(Math.max(0.001, laserSpec.w * laserProgress), laserSpec.h, 1);
      laserMat.opacity = 0.88 * laserProgress * visFade;
      divMat.opacity = 0.55 * divProgress * visFade;

      glyphMat.uniforms.uTime.value = anim.seqTime;
      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      clearTimeout(rebuildTimer);
      window.removeEventListener("resize", onResize);
      sec.removeEventListener("pointermove", onPointerMove);
      sec.removeEventListener("pointerleave", onPointerLeave);
      sec.removeEventListener("click", onClickStage);
      if (currentAtlasTex) currentAtlasTex.dispose();
      basePlane.dispose();
      instGeo.dispose();
      glyphMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      barGeo.dispose();
      laserMat.dispose();
      divMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [mfKey, sectionRef]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={hostRef} className="mf-webgl-host" aria-hidden="true" />;
}
