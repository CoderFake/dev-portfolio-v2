import * as THREE from "three";

/**
 * KIRO-style Cinema Post-FX ShaderPass:
 * - Fast 3-tap RGB chromatic sample at idle (cuts GPU memory bandwidth by 87.5%)
 * - 8-tap Radial Warp Zoom Blur when uZoom >= 0.0025 during scene transitions
 * - Horizontal Scan-Slice Glitch on Cut Beats, Film Grain & Vignette
 */
export function createAgencyPostFxPass() {
  return {
    uniforms: {
      tDiffuse: { value: null },
      uCA: { value: 0.0014 },
      uZoom: { value: 0.0 },
      uPanX: { value: 0.0 },
      uFlash: { value: 0.0 },
      uGl: { value: 0.0 },
      uSeed: { value: 0.0 },
      uTime: { value: 0.0 },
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
      uniform float uCA;
      uniform float uZoom;
      uniform float uPanX;
      uniform float uFlash;
      uniform float uGl;
      uniform float uSeed;
      uniform float uTime;
      varying vec2 vUv;

      float hash11(float n) {
        return fract(sin(n) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;

        if (uGl > 0.005) {
          float band = floor(uv.y * 30.0 + uSeed * 7.0);
          if (hash11(band + uSeed) > 0.74) {
            uv.x += (hash11(band * 1.73 + uSeed) - 0.5) * 0.09 * uGl;
          }
        }

        vec2 d = uv - 0.5;
        vec3 col = vec3(0.0);

        if (abs(uPanX) >= 0.0015) {
          // Directional horizontal 180-deg whip-pan motion blur
          for (int i = 0; i < 8; i++) {
            float fi = (float(i) / 7.0) - 0.5;
            vec2 q = vec2(uv.x + uPanX * fi, uv.y);
            vec2 off = vec2(uCA * 1.6, 0.0);
            col.r += texture2D(tDiffuse, clamp(q + off, 0.0, 1.0)).r;
            col.g += texture2D(tDiffuse, clamp(q, 0.0, 1.0)).g;
            col.b += texture2D(tDiffuse, clamp(q - off, 0.0, 1.0)).b;
          }
          col *= 0.125;
        } else if (uZoom < 0.0025) {
          vec2 off = d * uCA;
          col.r = texture2D(tDiffuse, clamp(uv + off, 0.0, 1.0)).r;
          col.g = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).g;
          col.b = texture2D(tDiffuse, clamp(uv - off, 0.0, 1.0)).b;
        } else {
          for (int i = 0; i < 8; i++) {
            float fi = float(i) / 8.0;
            float k = 1.0 - uZoom * fi;
            vec2 q = 0.5 + d * k;
            vec2 off = d * uCA * (1.0 + fi * 0.8);
            col.r += texture2D(tDiffuse, clamp(q + off, 0.0, 1.0)).r;
            col.g += texture2D(tDiffuse, clamp(q, 0.0, 1.0)).g;
            col.b += texture2D(tDiffuse, clamp(q - off, 0.0, 1.0)).b;
          }
          col *= 0.125;
        }

        float vig = smoothstep(1.12, 0.36, length(d * vec2(1.0, 0.76)));
        col *= mix(0.58, 1.0, vig);

        float grain = (hash11(dot(vUv, vec2(12.9898, 78.233)) * 43758.0 + uTime) - 0.5) * 0.032;
        col += grain;

        col = mix(col, vec3(0.92, 0.95, 1.0), clamp(uFlash, 0.0, 0.35));
        gl_FragColor = vec4(max(col, 0.0), 1.0);
      }
    `,
  };
}

/**
 * 3D Hyperspace Radial Speed Streaks driven by the Rust Wasm Compute Engine.
 */
export function createHyperspaceWarp(count, streakColors, wasmEngine) {
  const geom = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 6);

  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("color", new THREE.BufferAttribute(streakColors, 3));

  const mat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geom, mat);
  lines.visible = false;

  const update = (dt, intensity) => {
    const op = wasmEngine.updateHyperspaceStreaks(dt, intensity, count, positions);
    lines.visible = op > 0.02;
    if (!lines.visible) return;
    mat.opacity = op;
    geom.attributes.position.needsUpdate = true;
  };

  const dispose = () => {
    geom.dispose();
    mat.dispose();
  };

  return { lines, update, dispose };
}
