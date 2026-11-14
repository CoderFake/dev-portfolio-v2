const WASM_URL = "/wasm/portfolio_compute_core.wasm?v=9";

const SPIRAL_SLOTS = 18;
const FLOATS_PER_CARD = 29 * 4 * 3; // 348
const MAX_MF_GLYPHS = 256;
const MF_REST_STRIDE = 6;
const MF_OUT_STRIDE = 10;

let enginePromise = null;

async function instantiateWasm() {
  const res = await fetch(WASM_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Wasm module: ${res.status}`);
  }
  if (typeof WebAssembly.instantiateStreaming === "function") {
    try {
      const { instance } = await WebAssembly.instantiateStreaming(res.clone(), {});
      return instance.exports;
    } catch {
      // Fallback if server MIME type is application/octet-stream
    }
  }
  const bytes = await res.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {});
  return instance.exports;
}

/**
 * Singleton loader & zero-copy typed-array bridge to the Rust `portfolio_compute_core` Wasm engine.
 */
export function loadRustComputeEngine() {
  if (!enginePromise) {
    enginePromise = instantiateWasm().then((raw) => {
      let lastBuffer = null;
      let views = null;

      const syncViews = () => {
        if (lastBuffer === raw.memory.buffer && views) return views;
        lastBuffer = raw.memory.buffer;
        const mfSparkCount = raw.mf_spark_count();
        views = {
          spiralVerts: new Float32Array(
            lastBuffer,
            raw.spiral_verts_ptr(),
            SPIRAL_SLOTS * FLOATS_PER_CARD
          ),
          spiralMeta: new Float32Array(
            lastBuffer,
            raw.spiral_meta_ptr(),
            SPIRAL_SLOTS * 3
          ),
          spiralBounds: new Float32Array(
            lastBuffer,
            raw.spiral_bounds_ptr(),
            SPIRAL_SLOTS * 4
          ),
          mfGlyphOut: new Float32Array(
            lastBuffer,
            raw.mf_glyph_out_ptr(),
            MAX_MF_GLYPHS * MF_OUT_STRIDE
          ),
          mfSparkPos: new Float32Array(
            lastBuffer,
            raw.mf_spark_pos_ptr(),
            mfSparkCount * 3
          ),
          mfSparkCol: new Float32Array(
            lastBuffer,
            raw.mf_spark_col_ptr(),
            mfSparkCount * 4
          ),
          mfSparkCount,
        };
        return views;
      };

      const copyF32 = (ptr, len) =>
        new Float32Array(raw.memory.buffer, ptr, len).slice();

      return {
        raw,

        initCosmicBuffers(particleCount, starCount, streakCount) {
          raw.init_cosmic_buffers(particleCount, starCount, streakCount);
          lastBuffer = null; // Force view refresh after Wasm heap allocation
          const n3 = particleCount * 3;
          const s3 = starCount * 3;
          const neutronCount = raw.neutron_count();
          const nc3 = neutronCount * 3;
          return {
            p1: copyF32(raw.cosmic_buf_ptr(0), n3),
            p2: copyF32(raw.cosmic_buf_ptr(1), n3),
            p3: copyF32(raw.cosmic_buf_ptr(2), n3),
            p4: copyF32(raw.cosmic_buf_ptr(3), n3),
            p5: copyF32(raw.cosmic_buf_ptr(4), n3),
            normals: copyF32(raw.cosmic_buf_ptr(5), n3),
            colors: copyF32(raw.cosmic_buf_ptr(6), n3),
            scales: copyF32(raw.cosmic_buf_ptr(7), particleCount),
            opacities: copyF32(raw.cosmic_buf_ptr(8), particleCount),
            starPos: copyF32(raw.cosmic_buf_ptr(9), s3),
            starNorm: copyF32(raw.cosmic_buf_ptr(10), s3),
            starColor: copyF32(raw.cosmic_buf_ptr(11), s3),
            starScale: copyF32(raw.cosmic_buf_ptr(12), starCount),
            starOpacity: copyF32(raw.cosmic_buf_ptr(13), starCount),
            streakColors: copyF32(raw.cosmic_buf_ptr(14), streakCount * 6),
            neutronCount,
            neutronPos: copyF32(raw.cosmic_buf_ptr(15), nc3),
            neutronNorm: copyF32(raw.cosmic_buf_ptr(16), nc3),
            neutronColor: copyF32(raw.cosmic_buf_ptr(17), nc3),
            neutronScale: copyF32(raw.cosmic_buf_ptr(18), neutronCount),
            neutronOpacity: copyF32(raw.cosmic_buf_ptr(19), neutronCount),
          };
        },

        stepCosmicStage(
          dt,
          elapsed,
          sceneU,
          velSmooth,
          transWave,
          cutFlash,
          camZ,
          ptrX,
          ptrY,
          aspect
        ) {
          const outPtr = raw.step_cosmic_stage(
            dt,
            elapsed,
            sceneU,
            velSmooth,
            transWave,
            cutFlash,
            camZ,
            ptrX,
            ptrY,
            aspect
          );
          return new Float32Array(raw.memory.buffer, outPtr, 17);
        },

        updateHyperspaceStreaks(dt, intensity, streakCount, targetPositions) {
          const op = raw.update_streaks(dt, intensity);
          if (op <= 0.02) return 0;
          const view = new Float32Array(
            raw.memory.buffer,
            raw.streak_pos_ptr(),
            streakCount * 6
          );
          targetPositions.set(view);
          return op;
        },

        deformSpiralBatch(
          dt,
          totalOrbit,
          revealSpan,
          alpha,
          rx,
          rz,
          pitch,
          downP,
          hoveredIdx
        ) {
          const frontIdx = raw.deform_spiral_batch(
            dt,
            totalOrbit,
            revealSpan,
            alpha,
            rx,
            rz,
            pitch,
            downP,
            hoveredIdx
          );
          const v = syncViews();
          return {
            frontIdx,
            verts: v.spiralVerts,
            meta: v.spiralMeta,
            bounds: v.spiralBounds,
          };
        },

        commitManifestoGlyphs(restFloat32, count) {
          const safeCount = Math.min(MAX_MF_GLYPHS, Math.max(0, count | 0));
          const len = safeCount * MF_REST_STRIDE;
          const dest = new Float32Array(
            raw.memory.buffer,
            raw.mf_rest_input_ptr(),
            len
          );
          dest.set(restFloat32.subarray(0, len));
          raw.mf_commit_glyphs(safeCount);
          lastBuffer = null;
          return syncViews().mfSparkCount;
        },

        resetManifestoSim() {
          raw.mf_reset_sim();
        },

        triggerManifestoShockwave(wx, wy, strength = 1.0) {
          raw.mf_trigger_shockwave(wx, wy, strength);
        },

        stepManifesto(dt, seqTime, exitP, ptrWx, ptrWy, ptrActive, glyphCount) {
          raw.mf_step(dt, seqTime, exitP, ptrWx, ptrWy, ptrActive ? 1 : 0);
          const v = syncViews();
          const safeCount = Math.min(MAX_MF_GLYPHS, Math.max(0, glyphCount | 0));
          return {
            glyphOut: v.mfGlyphOut.subarray(0, safeCount * MF_OUT_STRIDE),
            sparkPos: v.mfSparkPos,
            sparkCol: v.mfSparkCol,
            sparkCount: v.mfSparkCount,
          };
        },
      };
    });
  }
  return enginePromise;
}
