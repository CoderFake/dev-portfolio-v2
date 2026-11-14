import * as THREE from "three";
import { scrollTelemetry } from "../common/motion/scrollVelocityStore";

export function syncSpiralInspectCamera(camera, domEl, st) {
  const yaw = scrollTelemetry.inspectYaw || 0;
  const spinVel = scrollTelemetry.inspectSpinVel || 0;
  const openP = scrollTelemetry.inspectOpenProgress || 0;
  const fovRatio = Math.tan((camera.fov * Math.PI) / 360) / 0.57735027;
  const mappedYaw = Math.atan2(Math.sin(yaw) * fovRatio, Math.cos(yaw));
  camera.rotation.order = "YXZ";
  camera.rotation.y = -mappedYaw;
  camera.rotation.z = -spinVel * 0.022;
  domEl.style.pointerEvents =
    st.alpha > 0.35 && st.downScroll < 0.08 && openP < 0.05 ? "auto" : "none";
  return Math.cos(yaw) > -0.28;
}

export const SEG_X = 28;
export const SEG_Y = 3;
export const SLOT_COUNT = 18;
export const STEP_ANGLE = 0.62;
export const FLOATS_PER_CARD = (SEG_X + 1) * (SEG_Y + 1) * 3; // 348
export const SPIRAL_RX = 3.72;
export const SPIRAL_RZ = 2.68;
export const SPIRAL_PITCH = 0.255;

export const VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uAlpha;
  uniform float uHover;
  uniform float uGroupY;
  uniform float uClimbFade;
  uniform float uCamZ;
  uniform float uSphereRadius;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(uMap, sampleUv);

    // Pixel-smooth upper-skyline vanish right at the top border of the viewport
    float topPortalMask = 1.0 - smoothstep(2.78, 3.56, vWorldPos.y) * uClimbFade;
    float outAlpha = tex.a * uAlpha * topPortalMask;

    // Perspective-exact 3D central sphere occlusion:
    // Back turns (z < 0) pass behind the blazing central sphere while front turns (z > 0) wrap across its front
    float backMask = smoothstep(-0.08, -0.72, vWorldPos.z);
    float rayScale = uCamZ / max(0.25, uCamZ - vWorldPos.z);
    vec2 projOnSpherePlane = vWorldPos.xy * rayScale;
    float rSphere = length(projOnSpherePlane - vec2(0.0, uGroupY)) / max(0.05, uSphereRadius);

    float behindSphereFade = smoothstep(0.62, 1.08, rSphere);
    outAlpha *= mix(1.0, behindSphereFade, backMask * 0.96);
    if (outAlpha < 0.03) discard;

    // Luminous orbital halo shading + warm atmospheric limb scatter near sphere edge
    float coilShade = gl_FrontFacing ? 1.04 : 0.78;
    float depthBoost = smoothstep(-2.6, 2.6, vWorldPos.z) * 0.22 + 0.86;
    float edgeRail = pow(abs(vUv.y - 0.5) * 2.0, 3.2);
    vec3 col = tex.rgb * coilShade * depthBoost;

    float limbScatter = (1.0 - smoothstep(0.66, 1.38, rSphere)) * backMask;
    col += vec3(1.0, 0.68, 0.30) * limbScatter * 0.45;
    col += vec3(0.24, 0.16, 0.08) * edgeRail * (0.35 + uHover * 0.65);
    col += vec3(0.18, 0.14, 0.09) * uHover;

    gl_FragColor = vec4(col, outAlpha);
  }
`;

export function bindSpiralInteractions({
  domEl,
  camera,
  meshes,
  slotsRef,
  animRef,
  onSelectRef,
}) {
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-99, -99);
  const drag = {
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  };

  const updateRayHover = (clientX, clientY) => {
    const rect = domEl.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(
      meshes.filter((m) => m.visible),
      false
    );
    const hitIdx = hits.length ? hits[0].object.userData.slotIndex : -1;
    animRef.current.hoveredMeshIdx = hitIdx;
    domEl.dataset.cursor = hitIdx >= 0 ? "95" : "";
  };

  const onPointerDown = (e) => {
    if (animRef.current.downScroll > 0.08 || scrollTelemetry.inspectOpenProgress > 0.04) return;
    drag.active = true;
    drag.startX = e.clientX;
    drag.startY = e.clientY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.moved = 0;
    animRef.current.isDragging = true;
    animRef.current.dragVel = 0;
  };

  const onPointerMove = (e) => {
    if (scrollTelemetry.inspectOpenProgress > 0.04) {
      if (animRef.current.hoveredMeshIdx !== -1) {
        animRef.current.hoveredMeshIdx = -1;
        domEl.dataset.cursor = "";
      }
      return;
    }
    if (drag.active) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.moved = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      const deltaRad = (dx - dy * 0.25) * 0.0048;
      animRef.current.baseOrbit += deltaRad;
      animRef.current.dragVel = deltaRad * 28;
    } else if (
      animRef.current.running &&
      animRef.current.alpha > 0.5 &&
      animRef.current.downScroll < 0.08
    ) {
      updateRayHover(e.clientX, e.clientY);
    }
  };

  const onPointerUp = (e) => {
    const wasDragging = drag.active;
    const dist = drag.moved;
    drag.active = false;
    animRef.current.isDragging = false;

    if (
      wasDragging &&
      dist < 7 &&
      animRef.current.alpha > 0.5 &&
      animRef.current.downScroll < 0.08 &&
      scrollTelemetry.inspectOpenProgress <= 0.04
    ) {
      updateRayHover(e.clientX, e.clientY);
      const idx = animRef.current.hoveredMeshIdx;
      const slots = slotsRef.current || [];
      if (idx >= 0 && slots[idx]) {
        onSelectRef.current?.(slots[idx].project);
      }
    }
  };

  const onPointerLeave = () => {
    drag.active = false;
    animRef.current.isDragging = false;
    animRef.current.hoveredMeshIdx = -1;
  };

  const onWheel = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2 && Math.abs(e.deltaX) > 3) {
      e.stopPropagation();
      animRef.current.baseOrbit -= e.deltaX * 0.003;
    }
  };

  domEl.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  domEl.addEventListener("pointerleave", onPointerLeave);
  domEl.addEventListener("wheel", onWheel, { passive: true });

  return () => {
    domEl.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    domEl.removeEventListener("pointerleave", onPointerLeave);
    domEl.removeEventListener("wheel", onWheel);
  };
}
