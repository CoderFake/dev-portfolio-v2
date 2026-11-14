use core::f32::consts::TAU;
use crate::math::Rng;

pub const MAX_MF_GLYPHS: usize = 256;
pub const MF_REST_STRIDE: usize = 6; // [tx, ty, tz, delay, group, hero_x]
pub const MF_OUT_STRIDE: usize = 10; // [px, py, pz, rx, ry, rz, scale, alpha, chroma, glow]
pub const MAX_MF_SPARKS: usize = 1400;

pub struct ManifestoSim {
    pub count: usize,
    pub rest_in: [f32; MAX_MF_GLYPHS * MF_REST_STRIDE],
    pub disp: [[f32; 3]; MAX_MF_GLYPHS],
    pub vel: [[f32; 3]; MAX_MF_GLYPHS],
    pub landed: [u8; MAX_MF_GLYPHS],
    pub out: [f32; MAX_MF_GLYPHS * MF_OUT_STRIDE],
    pub spark_seed: [[f32; 4]; MAX_MF_SPARKS], // [angle, radius, z_phase, hue]
    pub spark_pos: [f32; MAX_MF_SPARKS * 3],
    pub spark_col: [f32; MAX_MF_SPARKS * 4],
    pub spark_inited: bool,
}

impl ManifestoSim {
    pub fn new() -> Self {
        Self {
            count: 0,
            rest_in: [0.0; MAX_MF_GLYPHS * MF_REST_STRIDE],
            disp: [[0.0; 3]; MAX_MF_GLYPHS],
            vel: [[0.0; 3]; MAX_MF_GLYPHS],
            landed: [0; MAX_MF_GLYPHS],
            out: [0.0; MAX_MF_GLYPHS * MF_OUT_STRIDE],
            spark_seed: [[0.0; 4]; MAX_MF_SPARKS],
            spark_pos: [0.0; MAX_MF_SPARKS * 3],
            spark_col: [0.0; MAX_MF_SPARKS * 4],
            spark_inited: false,
        }
    }

    pub fn ensure_sparks(&mut self, rng: &mut Rng) {
        if self.spark_inited {
            return;
        }
        self.spark_inited = true;
        for i in 0..MAX_MF_SPARKS {
            let ang = rng.f32() * TAU;
            let rad = 0.6 + rng.f32().powf(0.68) * 7.8;
            let z_ph = rng.f32();
            let hue = rng.f32();
            self.spark_seed[i] = [ang, rad, z_ph, hue];
        }
    }

    pub fn commit_glyphs(&mut self, count: usize, rng: &mut Rng) {
        self.ensure_sparks(rng);
        self.count = count.min(MAX_MF_GLYPHS);
        self.reset_state();
    }

    pub fn reset_state(&mut self) {
        for i in 0..MAX_MF_GLYPHS {
            self.disp[i] = [0.0, 0.0, 0.0];
            self.vel[i] = [0.0, 0.0, 0.0];
            self.landed[i] = 0;
        }
    }

    pub fn trigger_shockwave(&mut self, wx: f32, wy: f32, strength: f32) {
        let s = strength.clamp(0.2, 2.5);
        for i in 0..self.count {
            let b = i * MF_REST_STRIDE;
            let gx = self.rest_in[b] + self.disp[i][0];
            let gy = self.rest_in[b + 1] + self.disp[i][1];
            let dx = gx - wx;
            let dy = gy - wy;
            let dist = (dx * dx + dy * dy).sqrt();
            let falloff = (1.0 - (dist / 6.5).min(1.0)).powi(2);
            if falloff > 0.001 {
                let inv = 1.0 / dist.max(0.45);
                self.vel[i][0] += dx * inv * 3.6 * falloff * s;
                self.vel[i][1] += dy * inv * 3.2 * falloff * s;
                self.vel[i][2] += 7.8 * falloff * s;
            }
        }
    }

    pub fn step(
        &mut self,
        dt: f32,
        seq_time: f32,
        exit_p: f32,
        ptr_wx: f32,
        ptr_wy: f32,
        ptr_active: bool,
    ) {
        let safe_dt = dt.clamp(0.001, 0.045);
        let ex = exit_p.clamp(0.0, 1.0);
        let ex2 = ex * ex;

        for i in 0..self.count {
            let b = i * MF_REST_STRIDE;
            let tx = self.rest_in[b];
            let ty = self.rest_in[b + 1];
            let tz = self.rest_in[b + 2];
            let delay = self.rest_in[b + 3];
            let group = self.rest_in[b + 4];

            let is_kpi_val = (group - 2.0).abs() < 0.1 || (group - 3.0).abs() < 0.1;
            let is_meta_title = (group - 4.0).abs() < 0.1;
            let is_meta_sub = group > 4.5;
            let is_meta = is_meta_title || is_meta_sub;
            let t_loc = seq_time - delay;

            let base_x: f32;
            let base_y: f32;
            let base_z: f32;
            let mut rx: f32;
            let mut ry: f32;
            let rz = 0.0f32;
            let mut scale: f32;
            let mut alpha: f32;
            let mut chroma: f32;
            let mut glow: f32;

            if t_loc <= 0.0 {
                base_x = tx;
                base_y = ty;
                base_z = 6.0;
                rx = 0.0;
                ry = 0.0;
                scale = 1.0;
                alpha = 0.0;
                chroma = 1.0;
                glow = 0.0;
            } else {
                // Non-overlapping 4-tier optical zoom-out kept strictly inside CinemaScope frame
                let (dur, sz, x_fan, y_pull, sc0) = if (group - 0.0).abs() < 0.1 {
                    (0.56, 4.95, 0.18, 0.22, 1.10)
                } else if (group - 1.0).abs() < 0.1 {
                    (0.56, 4.95, 0.18, 0.18, 1.10)
                } else if is_kpi_val {
                    (0.54, 5.15, 0.18, 0.22, 1.14)
                } else if is_meta_title {
                    (0.44, 3.25, 0.10, 0.12, 1.04)
                } else {
                    (0.42, 3.05, 0.08, 0.12, 1.03)
                };

                let u = (t_loc / dur).clamp(0.0, 1.0);
                let ease = 1.0 - (1.0 - u).powi(3);
                let inv = 1.0 - ease;

                base_x = tx * (1.0 + inv * x_fan);
                base_y = ty * (1.0 - inv * y_pull);
                base_z = sz + (tz - sz) * ease;

                let tilt_sign = if ty >= 0.0 { 1.0 } else { -1.0 };
                rx = inv * 0.42 * tilt_sign;
                ry = inv * -0.38 * (tx * 0.20).clamp(-1.0, 1.0);
                scale = sc0 + (1.0 - sc0) * ease;
                alpha = (u / 0.18).clamp(0.0, 1.0);
                chroma = inv.powf(1.35) * (if is_meta { 0.45 } else { 1.0 });
                glow = inv * (if is_meta { 0.45 } else { 0.85 });

                if u > 0.92 && self.landed[i] == 0 {
                    self.landed[i] = 1;
                    self.vel[i][2] -= if is_meta { 0.45 } else { 1.15 };
                }
            }

            // Real-Time 2nd-Order Hooke's Law + Cursor 3D Optical Prime-Lens Field
            let mut target_dx = 0.0f32;
            let mut target_dy = 0.0f32;
            let mut target_dz = 0.0f32;

            if ptr_active && alpha > 0.45 && ex < 0.05 {
                let dx = base_x - ptr_wx;
                let dy = base_y - ptr_wy;
                let dist = (dx * dx + dy * dy).sqrt();
                let lens_r = 2.55;
                if dist < lens_r {
                    let w = (1.0 - dist / lens_r).powi(2);
                    target_dz = 1.12 * w;
                    target_dx = dx * 0.22 * w;
                    target_dy = dy * 0.18 * w;
                    ry += (-dx / lens_r) * 0.30 * w;
                    rx += (dy / lens_r) * 0.24 * w;
                    scale += 0.08 * w;
                    glow += 0.68 * w;
                    chroma = (chroma + 0.16 * w).min(1.0);
                }
            }

            // Subtle continuous 60fps cosmic breathing wave once settled
            if self.landed[i] == 1 && ex < 0.05 {
                let wave = (seq_time * 1.85 + tx * 0.42 + ty * 0.6).sin();
                target_dz += wave * 0.055;
            }

            let stiffness = 148.0;
            let damping = 14.2;
            for axis in 0..3 {
                let tgt = [target_dx, target_dy, target_dz][axis];
                let err = self.disp[i][axis] - tgt;
                let acc = -stiffness * err - damping * self.vel[i][axis];
                self.vel[i][axis] += acc * safe_dt;
                self.disp[i][axis] += self.vel[i][axis] * safe_dt;
            }

            let mut px = base_x + self.disp[i][0];
            let mut py = base_y + self.disp[i][1];
            let mut pz = base_z + self.disp[i][2];

            // Hyperspace Exit Pull-Back (< 0.30s clean exit)
            if ex > 0.001 {
                px *= 1.0 - ex2 * 0.55;
                py *= 1.0 - ex2 * 0.55;
                pz -= ex2 * 19.5;
                scale *= (1.0 - ex * 0.65).max(0.1);
                alpha *= (1.0 - ex * 1.25).clamp(0.0, 1.0);
                chroma = (chroma + ex * 0.85).min(1.0);
            }

            let o = i * MF_OUT_STRIDE;
            self.out[o] = px;
            self.out[o + 1] = py;
            self.out[o + 2] = pz;
            self.out[o + 3] = rx;
            self.out[o + 4] = ry;
            self.out[o + 5] = rz;
            self.out[o + 6] = scale;
            self.out[o + 7] = alpha;
            self.out[o + 8] = chroma;
            self.out[o + 9] = glow.min(1.4);
        }

        // Step 1,400 Relativistic Frustum Vortex & Ambient Starlight Sparks
        let rush = (1.0 - (seq_time / 2.6).clamp(0.0, 1.0)).powi(2);
        let speed = 0.22 + rush * 2.4;
        let vis_alpha = (1.0 - ex * 1.3).clamp(0.0, 1.0);

        for i in 0..MAX_MF_SPARKS {
            let [ang0, rad0, z_ph, hue] = self.spark_seed[i];
            let cyc = (z_ph - seq_time * speed * 0.32).rem_euclid(1.0);
            let z = -3.5 + cyc * 14.2;
            let spin = ang0 + seq_time * (0.18 + rush * 0.85) * (if i % 2 == 0 { 1.0 } else { -1.0 });
            let funnel = 0.55 + 0.65 * ((z + 3.5) / 14.2);
            let r = rad0 * funnel;
            let (s, c) = spin.sin_cos();
            let mut sx = c * r * 1.35;
            let mut sy = s * r * 0.78;

            if ptr_active {
                let dx = sx - ptr_wx;
                let dy = sy - ptr_wy;
                let d2 = dx * dx + dy * dy;
                if d2 < 5.5 {
                    let push = (1.0 - d2 / 5.5) * 0.45;
                    sx += dx * push;
                    sy += dy * push;
                }
            }

            let p3 = i * 3;
            self.spark_pos[p3] = sx;
            self.spark_pos[p3 + 1] = sy;
            self.spark_pos[p3 + 2] = z - ex2 * 14.0;

            let edge_fade = (cyc * 4.0).min(1.0) * ((1.0 - cyc) * 4.5).min(1.0);
            let a = edge_fade * (0.22 + rush * 0.58) * vis_alpha;

            let c4 = i * 4;
            if hue < 0.52 {
                // Electric Cyan
                self.spark_col[c4] = 0.38;
                self.spark_col[c4 + 1] = 0.78;
                self.spark_col[c4 + 2] = 1.0;
            } else if hue < 0.84 {
                // Solar Gold
                self.spark_col[c4] = 1.0;
                self.spark_col[c4 + 1] = 0.68;
                self.spark_col[c4 + 2] = 0.24;
            } else {
                // Pure Starlight White
                self.spark_col[c4] = 0.95;
                self.spark_col[c4 + 1] = 0.98;
                self.spark_col[c4 + 2] = 1.0;
            }
            self.spark_col[c4 + 3] = a;
        }
    }
}
