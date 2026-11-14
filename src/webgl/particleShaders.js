import * as THREE from "three";

export const PARTICLE_VERTEX_SHADER = `
attribute float opacity;
attribute float scale;
attribute vec3 position2;
attribute vec3 position3;
attribute vec3 position4;
attribute vec3 position5;

uniform float uIntro;
uniform float uTime;
uniform float uProgress;
uniform float uVelocity;
uniform float uDpr;
uniform float uIsStarfield;
uniform vec2 uCursor;

varying float vOpacity;
varying float vScale;
varying vec3 vPos;
varying vec3 vColor;
varying float vVawe;
varying float vEnergy;

vec3 curlFlow(vec3 p, float t) {
  float x = sin(p.y * 0.72 + t * 1.15) - cos(p.z * 0.68 - t * 0.92);
  float y = sin(p.z * 0.76 + t * 1.05) - cos(p.x * 0.74 + t * 0.88);
  float z = sin(p.x * 0.69 - t * 0.98) - cos(p.y * 0.79 + t * 1.12);
  return vec3(x, y, z) * 0.5;
}

mat2 rot2d(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec3 mixedPosition = position;
  float vawe = 0.0;
  float velBoost = clamp(abs(uVelocity) * 0.045, 0.0, 1.0);

  if (uIsStarfield < 0.5) {
    float progress = clamp(uProgress, 0.0, 1.0) * 3.9999;
    float fractProgress = fract(progress);

    vec3 posA = position;
    posA = mix(posA, position2, step(1.0, progress));
    posA = mix(posA, position3, step(2.0, progress));
    posA = mix(posA, position4, step(3.0, progress));

    vec3 posB = position2;
    posB = mix(posB, position3, step(1.0, progress));
    posB = mix(posB, position4, step(2.0, progress));
    posB = mix(posB, position5, step(3.0, progress));

    // Per-particle staggered morph delay for organic cascading peel-and-lock
    float stagger = scale * 0.30;
    float localT = smoothstep(0.02 + stagger, 0.70 + stagger, fractProgress);
    mixedPosition = mix(posA, posB, localT);

    float rawWave = sin(smoothstep(0.05, 0.95, fractProgress) * 3.14159265);
    vawe = rawWave * rawWave * rawWave;

    // Galactic vortex spiral twist + divergence-free curl flow during morph peak
    float swirlAngle = vawe * 1.35 * (0.35 + scale * 0.75);
    mixedPosition.xz = rot2d(swirlAngle) * mixedPosition.xz;
    mixedPosition += curlFlow(mixedPosition * 0.55, uTime * 0.65) * vawe * (1.35 + scale * 1.15);
  }

  vVawe = vawe;

  // Controlled nebula expansion so particles never blow past camera near-plane (z=12)
  vec4 pos = vec4(mixedPosition * (1.0 + vawe * 1.18), 1.0);
  vec4 modelPosition = modelMatrix * pos;

  float sinOffset = scale * 10.0;
  float scaleFactor = scale * 2.0 - 1.0;

  modelPosition.xyz += normalize(normal) * vawe * 1.45 * scale;
  float intensity = (0.13 + vawe * 0.22 + velBoost * 0.14) * scaleFactor;
  modelPosition.x += sin(uTime * scale + sinOffset) * intensity;
  modelPosition.y += cos(uTime * scale + sinOffset) * intensity;
  modelPosition.y += uVelocity * 0.018 * scale * (1.0 - uIsStarfield * 0.65);

  vec4 wPos = modelMatrix * vec4(vec3(0.0), 1.0);
  vec3 cursor = vec3(uCursor.xy, wPos.z);
  vec2 diff = modelPosition.xy - cursor.xy;
  float diffLength = length(diff);
  float distTpc = 1.0 - smoothstep(0.0, 4.1, diffLength);

  if (uIsStarfield < 0.5) {
    vec2 swirlTang = vec2(-diff.y, diff.x);
    vec2 pushXY = mix(diff, diff + swirlTang * 0.45, distTpc);
    modelPosition.xyz += normalize(vec3(pushXY, 1.0)) * distTpc * (0.72 + vawe * 1.15);
  }

  vec4 viewPosition = viewMatrix * modelPosition;
  gl_Position = projectionMatrix * viewPosition;

  vOpacity = opacity;
  vScale = scale;
  vPos = modelPosition.xyz;
  vColor = color;
  vEnergy = clamp(distTpc * 0.85 + vawe * 0.55 + velBoost * 0.45, 0.0, 1.0);

  float size = clamp(6.0 * scale, 2.1, 6.0);
  float pointPx = 2.35 * (
    size +
    (sin(uTime * 4.5 + sinOffset) * 0.5 + 0.5) * 1.85 * scaleFactor -
    1.25 * vawe * scaleFactor +
    velBoost * 1.15
  ) + distTpc * 10.5 * (1.0 - uIsStarfield);

  gl_PointSize = pointPx * mix(1.0, 1.35, clamp(uDpr - 1.0, 0.0, 1.0));
}
`;

export const PARTICLE_FRAGMENT_SHADER = `
uniform float uOpacity;
uniform float uIntro;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorD;

varying float vOpacity;
varying float vScale;
varying vec3 vPos;
varying vec3 vColor;
varying float vVawe;
varying float vEnergy;

float mod289(float x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 perm(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }

float noise(vec3 p) {
  vec3 a = floor(p);
  vec3 d = p - a;
  d = d * d * (3.0 - 2.0 * d);

  vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0);
  vec4 k1 = perm(b.xyxy);
  vec4 k2 = perm(k1.xyxy + b.zzww);

  vec4 c = k2 + a.zzzz;
  vec4 k3 = perm(c);
  vec4 k4 = perm(c + 1.0);

  vec4 o1 = fract(k3 * (1.0 / 41.0));
  vec4 o2 = fract(k4 * (1.0 / 41.0));

  vec4 o3 = o2 * d.z + o1 * (1.0 - d.z);
  vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x);

  return o4.y * d.y + o4.x * (1.0 - d.y);
}

void main() {
  float dist = distance(gl_PointCoord, vec2(0.5)) * 2.0;
  float core = smoothstep(0.55, 0.92, 1.0 - dist);
  float halo = smoothstep(0.08, 0.85, 1.0 - dist) * 0.55;
  float strength = clamp(core + halo, 0.0, 1.0);
  if (strength <= 0.002) discard;

  float pct = clamp(noise((vPos + uTime * 0.48) * 0.48) * 2.0 - 0.48, 0.0, 1.0);
  vec3 baseColor = mix(uColorD, uColorA, pct);
  vec3 hotWhite = vec3(1.0, 0.96, 0.88);
  vec3 color = mix(baseColor, hotWhite, core * vEnergy * 0.58);

  float alpha = (0.38 + vScale * 0.62) * vOpacity * uIntro;
  alpha *= (1.0 - smoothstep(1.5, -7.5, vPos.z) * 0.52) * (1.0 + vVawe * 0.16);
  alpha *= uOpacity;

  gl_FragColor = vec4(strength * color, strength * alpha);
}
`;

export function createPixelMatrixPass() {
  return {
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uSize: { value: 260 },
      dpr: { value: 1 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uTime;
      uniform float uIntro;
      uniform float uSize;
      uniform float dpr;
      uniform vec2 uResolution;
      varying vec2 vUv;

      float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
      }

      void main() {
        vec2 st = gl_FragCoord.xy / uResolution.xy;
        float aspect = uResolution.y / uResolution.x;
        st.y *= aspect;
        vec2 sti = st;

        vec4 color = texture2D(tDiffuse, vUv);

        st *= uSize;
        vec2 ipos = floor(st);
        vec3 modColor = vec3(1.0 - smoothstep(0.1, 0.3, length(ipos + vec2(0.5) - st)));
        modColor *= (1.0 / dpr) * (1.0 / dpr);
        modColor *= random(ipos * (0.0004 * uTime + 1.0));

        float tcp = max(max(color.r, color.g), color.b);
        vec2 center = vec2(0.5, 0.5 * aspect) * dpr;
        float vignette = max(0.0, 1.0 * (dpr * dpr) - length(center - sti));
        vec3 bgSparkle = modColor * 0.12 * vignette * uIntro;

        gl_FragColor.rgb = mix(color.rgb, color.rgb + bgSparkle, 1.0 - smoothstep(0.0, 0.18, tcp));
        gl_FragColor.a = 1.0;
      }
    `,
  };
}

export function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.35, "rgba(110, 175, 255, 0.35)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
