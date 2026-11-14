import * as THREE from "three";

const NEUTRON_VERTEX_SHADER = `
  attribute vec3 aMeta;
  attribute float scale;
  attribute float opacity;

  uniform float uTime;
  uniform float uDpr;
  uniform float uReveal;
  uniform float uWhip;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vHot;

  void main() {
    float kind = aMeta.x;
    float param = aMeta.y;
    float phase = aMeta.z;

    vec3 p = position;
    float pulse = 0.0;

    if (kind > 0.5 && kind < 1.5) {
      // Twin relativistic bipolar pulsar jets: plasma shocks racing outward from poles
      float wave = sin((param * 2.8 - uTime * 3.6 + phase * 0.22) * 6.2831853);
      pulse = pow(max(0.0, wave), 3.0);
      p.xz *= 1.0 + pulse * 0.18;
    } else if (kind >= 1.5 && kind < 2.5) {
      // Dipole magnetosphere arcs: charged plasma streaming toward magnetic poles
      float arcDist = abs(param - 0.5) * 2.0;
      float wave = sin((arcDist * 2.2 - uTime * 2.5 + phase * 0.5) * 6.2831853);
      pulse = pow(max(0.0, wave), 3.0) * 0.85;
    } else if (kind >= 2.5) {
      // Equatorial accretion disk: differential Keplerian swirl shimmer
      float swirl = sin((param * 5.0 - uTime * 2.1 + phase) * 6.2831853);
      pulse = max(0.0, swirl) * (1.0 - param * 0.55) * 0.55;
      p.y += sin(uTime * 3.2 + phase * 6.2831853) * 0.035;
    } else {
      // Super-dense neutron star crust + polar caps
      pulse = 0.35 + 0.35 * sin(uTime * 9.5 + phase * 6.2831853) * (0.4 + param * 0.6);
    }

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distScale = 12.5 / max(1.5, -mvPosition.z);
    float basePx = (3.2 + scale * 5.6 + pulse * 3.8 + uWhip * 1.8) * distScale;
    gl_PointSize = basePx * mix(1.0, 1.35, clamp(uDpr - 1.0, 0.0, 1.0));

    vColor = color;
    vHot = clamp(pulse + (kind < 0.5 ? 0.38 : 0.0), 0.0, 1.0);
    vAlpha = opacity * uReveal * (0.76 + pulse * 0.42);
  }
`;

const NEUTRON_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vHot;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;

    float core = smoothstep(0.52, 0.96, 1.0 - d);
    float halo = pow(max(0.0, 1.0 - d), 2.1) * 0.68;
    float strength = clamp(core + halo, 0.0, 1.0);

    vec3 hotWhite = vec3(0.98, 0.99, 1.0);
    vec3 col = mix(vColor, hotWhite, clamp(core * 0.62 + vHot * 0.42, 0.0, 1.0));

    gl_FragColor = vec4(col * strength, strength * vAlpha);
  }
`;

function createPulsarCoronaTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0.0, "rgba(245, 252, 255, 1.0)");
  grad.addColorStop(0.18, "rgba(120, 228, 255, 0.72)");
  grad.addColorStop(0.48, "rgba(56, 138, 255, 0.24)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createNeutronStarSystem(bufs, dpr) {
  const root = new THREE.Group();
  root.visible = false;
  root.rotation.set(0.16, 0.0, -0.2);

  const spinGroup = new THREE.Group();
  root.add(spinGroup);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(bufs.neutronPos, 3));
  geom.setAttribute("aMeta", new THREE.BufferAttribute(bufs.neutronNorm, 3));
  geom.setAttribute("color", new THREE.BufferAttribute(bufs.neutronColor, 3));
  geom.setAttribute("scale", new THREE.BufferAttribute(bufs.neutronScale, 1));
  geom.setAttribute("opacity", new THREE.BufferAttribute(bufs.neutronOpacity, 1));

  const uniforms = {
    uTime: { value: 0 },
    uDpr: { value: dpr },
    uReveal: { value: 0 },
    uWhip: { value: 0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexShader: NEUTRON_VERTEX_SHADER,
    fragmentShader: NEUTRON_FRAGMENT_SHADER,
  });

  const points = new THREE.Points(geom, mat);
  points.frustumCulled = false;
  spinGroup.add(points);

  const coronaTex = createPulsarCoronaTexture();
  const innerCoronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const innerCorona = new THREE.Sprite(innerCoronaMat);
  innerCorona.scale.setScalar(4.8);
  root.add(innerCorona);

  const outerAuraMat = new THREE.SpriteMaterial({
    map: coronaTex,
    color: new THREE.Color("#3b82f6"),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const outerAura = new THREE.Sprite(outerAuraMat);
  outerAura.scale.setScalar(9.6);
  root.add(outerAura);

  const syncLayout = (width, height) => {
    const aspect = width / Math.max(1, height);
    const halfH = 12.5 * Math.tan(Math.PI / 6); // 7.2169 at dz = 12.5 (z = 24.5)
    if (width <= 900) {
      root.position.set(0.0, 3.15, 24.5);
      root.scale.setScalar(0.56);
    } else {
      const halfW = halfH * aspect;
      // World +X maps to SCREEN LEFT when camera looks along +Z (yaw = PI)
      root.position.set(halfW * 0.46, 0.08, 24.5);
      root.scale.setScalar(0.92);
    }
  };

  const update = (elapsed, openProgress, whipBoost, dprNow) => {
    const active = openProgress > 0.004;
    root.visible = active;
    if (!active) return;

    const reveal = Math.min(1, openProgress * 1.18);
    uniforms.uTime.value = elapsed;
    uniforms.uReveal.value = reveal;
    uniforms.uWhip.value = whipBoost;
    if (dprNow) uniforms.uDpr.value = dprNow;

    // Rapid pulsar lighthouse rotation around Y spin axis
    spinGroup.rotation.y = elapsed * 2.15;

    const beat = 0.88 + 0.12 * Math.sin(elapsed * 9.5);
    innerCoronaMat.opacity = 0.62 * reveal * beat;
    innerCorona.scale.setScalar(4.6 + 0.35 * beat);
    outerAuraMat.opacity = 0.28 * reveal;
  };

  const dispose = () => {
    geom.dispose();
    mat.dispose();
    coronaTex.dispose();
    innerCoronaMat.dispose();
    outerAuraMat.dispose();
  };

  return { root, syncLayout, update, dispose };
}
