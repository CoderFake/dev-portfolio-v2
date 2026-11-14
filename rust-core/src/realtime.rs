use core::f32::consts::{PI, TAU};
use crate::math::Rng;

pub const SPIRAL_SLOTS: usize = 18;
pub const SEG_X: usize = 28;
pub const SEG_Y: usize = 3;
pub const VERTS_PER_CARD: usize = (SEG_X + 1) * (SEG_Y + 1); // 116
pub const FLOATS_PER_CARD: usize = VERTS_PER_CARD * 3; // 348
pub const MAX_STREAKS: usize = 920;

pub struct RealtimeState {
    pub spiral_verts: Vec<f32>,
    pub spiral_meta: [f32; SPIRAL_SLOTS * 3], // [visible, alpha, hover]
    pub spiral_bounds: [f32; SPIRAL_SLOTS * 4], // [cx, cy, cz, radius]
    pub hover_vals: [f32; SPIRAL_SLOTS],
    pub streak_seeds: Vec<[f32; 3]>,
    pub streak_pos: Vec<f32>,
    pub streak_colors: Vec<f32>,
    pub streak_count: usize,
    pub streak_travel: f32,
    pub cosmic_out: [f32; 17],
    pub cur_progress: f32,
    pub cur_cloud_pos: [f32; 3],
    pub cur_cloud_scale: f32,
    pub cur_star_rot: [f32; 2],
    pub cur_vel: f32,
    pub cur_zoom: f32,
    pub cur_cam_xy: [f32; 2],
}

impl RealtimeState {
    pub fn new() -> Self {
        Self {
            spiral_verts: vec![0.0; SPIRAL_SLOTS * FLOATS_PER_CARD],
            spiral_meta: [0.0; SPIRAL_SLOTS * 3],
            spiral_bounds: [0.0; SPIRAL_SLOTS * 4],
            hover_vals: [0.0; SPIRAL_SLOTS],
            streak_seeds: Vec::with_capacity(MAX_STREAKS),
            streak_pos: vec![0.0; MAX_STREAKS * 6],
            streak_colors: vec![0.0; MAX_STREAKS * 6],
            streak_count: 0,
            streak_travel: 0.0,
            cosmic_out: [0.0; 17],
            cur_progress: 0.0,
            cur_cloud_pos: [3.5, 0.15, 0.0],
            cur_cloud_scale: 1.0,
            cur_star_rot: [0.0, 0.0],
            cur_vel: 0.0,
            cur_zoom: 0.0,
            cur_cam_xy: [0.0, 0.0],
        }
    }

    pub fn init_streaks(&mut self, count: usize, rng: &mut Rng) {
        let n = count.min(MAX_STREAKS);
        self.streak_count = n;
        self.streak_seeds.clear();
        for i in 0..n {
            let angle = rng.f32() * TAU;
            let radius = 1.8 + rng.f32().powf(0.72) * 24.0;
            self.streak_seeds
                .push([angle.cos() * radius, angle.sin() * radius, rng.f32() * 180.0]);
            let pick = rng.f32();
            let head = if pick < 0.65 {
                [0.88, 0.93, 1.0]
            } else if pick < 0.85 {
                [0.35, 0.62, 1.0]
            } else {
                [1.0, 0.68, 0.28]
            };
            let b = i * 6;
            self.streak_colors[b] = head[0];
            self.streak_colors[b + 1] = head[1];
            self.streak_colors[b + 2] = head[2];
            self.streak_colors[b + 3] = 0.0;
            self.streak_colors[b + 4] = 0.0;
            self.streak_colors[b + 5] = 0.0;
        }
    }

    pub fn update_streaks(&mut self, dt: f32, intensity: f32) -> f32 {
        let op = intensity.clamp(0.0, 0.85);
        if op <= 0.02 {
            return 0.0;
        }
        self.streak_travel += dt * (45.0 + op * 145.0);
        let streak_len = 3.5 + op * 22.0;

        for i in 0..self.streak_count {
            let [x, y, z0] = self.streak_seeds[i];
            let z = -(((z0 - self.streak_travel).rem_euclid(180.0))) - 2.0;
            let len = streak_len * (0.45 + ((i % 7) as f32) / 7.0);
            let b = i * 6;
            self.streak_pos[b] = x;
            self.streak_pos[b + 1] = y;
            self.streak_pos[b + 2] = z;
            self.streak_pos[b + 3] = x;
            self.streak_pos[b + 4] = y;
            self.streak_pos[b + 5] = z - len;
        }
        op
    }

    pub fn step_cosmic_stage(
        &mut self,
        dt: f32,
        elapsed: f32,
        scene_u: f32,
        vel_smooth: f32,
        trans_wave: f32,
        cut_flash: f32,
        cam_z: f32,
        ptr_x: f32,
        ptr_y: f32,
        aspect: f32,
    ) {
        let safe_aspect = aspect.clamp(0.35, 3.2);
        let is_mobile = safe_aspect < 0.92;
        let factor = if is_mobile { 0.45 } else { 1.0 };
        let y_factor = if is_mobile { 0.884 } else { 1.0 };
        let u = scene_u.clamp(0.0, 6.0);
        let seg = (u.floor() as usize).min(5);
        let t = (u - seg as f32).clamp(0.0, 1.0);
        let ease_t = if t < 0.5 {
            2.0 * t * t
        } else {
            1.0 - (-2.0 * t + 2.0) * (-2.0 * t + 2.0) * 0.5
        };

        const PROG_KEYS: [f32; 7] = [0.0, 0.125, 0.25, 0.5, 0.75, 0.875, 1.0];
        const POS_KEYS: [[f32; 3]; 7] = [
            [3.5, 0.15, 0.0],
            [0.0, 0.0, 1.2],
            [-3.8, -0.2, 0.0],
            [0.0, -1.21, 0.0],
            [3.6, -0.25, 0.0],
            [0.35, 0.1, 0.85],
            [-0.8, -0.15, 0.4],
        ];

        let target_prog = PROG_KEYS[seg] + (PROG_KEYS[seg + 1] - PROG_KEYS[seg]) * t;
        let p0 = POS_KEYS[seg];
        let p1 = POS_KEYS[seg + 1];
        let tx = (p0[0] + (p1[0] - p0[0]) * ease_t) * factor;
        let ty = (p0[1] + (p1[1] - p0[1]) * ease_t) * y_factor;
        let tz = (p0[2] + (p1[2] - p0[2]) * ease_t) * factor;

        let d3 = ((u - 3.0).abs() / 0.82).min(1.0);
        let s3_free = d3 * d3 * (3.0 - 2.0 * d3);
        let s3_weight = 1.0 - s3_free;
        let base_scale = if is_mobile { 0.84 } else { 1.0 };
        let s3_scale = if safe_aspect >= 1.15 {
            1.24
        } else {
            (safe_aspect * 1.04).clamp(0.47, 1.24)
        };
        let target_scale = base_scale + (s3_scale - base_scale) * s3_weight;

        let k_scrub = (dt * 4.5).min(1.0);
        self.cur_progress += (target_prog - self.cur_progress) * k_scrub;
        self.cur_cloud_pos[0] += (tx - self.cur_cloud_pos[0]) * k_scrub;
        self.cur_cloud_pos[1] += (ty - self.cur_cloud_pos[1]) * k_scrub;
        self.cur_cloud_pos[2] += (tz - self.cur_cloud_pos[2]) * k_scrub;
        self.cur_cloud_scale += (target_scale - self.cur_cloud_scale) * k_scrub;

        let norm_p = u / 6.0;
        let k_star = (dt * 3.8).min(1.0);
        self.cur_star_rot[0] += (norm_p * PI * 1.4 - self.cur_star_rot[0]) * k_star;
        self.cur_star_rot[1] += (norm_p * TAU - self.cur_star_rot[1]) * k_star;

        let k8 = (dt * 8.0).min(1.0);
        self.cur_vel += (vel_smooth - self.cur_vel) * k8;

        let vel_norm = (vel_smooth.abs() * 0.04).clamp(0.0, 1.0);
        let intro_burst = if cam_z > 13.0 {
            ((cam_z - 12.0) / 38.0).clamp(0.0, 0.9)
        } else {
            0.0
        };
        let warp_int = intro_burst.max(trans_wave * 0.68 + vel_norm * 0.55);

        let target_zoom = trans_wave * 0.11 + vel_norm * 0.09 + intro_burst * 0.15;
        self.cur_zoom += (target_zoom - self.cur_zoom) * k8;

        let ca = 0.0012 + trans_wave * 0.0046 + vel_norm * 0.0038 + cut_flash * 0.0055;
        let gl = if cut_flash > 0.25 { cut_flash * 0.65 } else { 0.0 };
        let flash = cut_flash * 0.15;
        let seed = ((elapsed * 30.0).floor() as i32 % 97) as f32;

        let ptr_scale = 0.08 + 0.92 * s3_free;
        let cam_tx = ptr_x * (if is_mobile { 0.6 } else { 2.6 }) * ptr_scale;
        let cam_ty = ptr_y * (if is_mobile { 0.4 } else { 2.0 }) * ptr_scale;
        let k_cam = (dt * 3.5).min(1.0);
        self.cur_cam_xy[0] += (cam_tx - self.cur_cam_xy[0]) * k_cam;
        self.cur_cam_xy[1] += (cam_ty - self.cur_cam_xy[1]) * k_cam;

        self.cosmic_out = [
            self.cur_progress,
            self.cur_cloud_pos[0],
            self.cur_cloud_pos[1],
            self.cur_cloud_pos[2],
            self.cur_star_rot[0],
            self.cur_star_rot[1],
            self.cur_vel,
            warp_int,
            self.cur_zoom,
            ca,
            gl,
            flash,
            seed,
            self.cur_cam_xy[0],
            self.cur_cam_xy[1],
            (elapsed * 0.45).sin() * 0.22,
            self.cur_cloud_scale,
        ];
    }

    pub fn deform_spiral_batch(
        &mut self,
        dt: f32,
        total_orbit: f32,
        reveal_span: f32,
        alpha: f32,
        rx: f32,
        rz: f32,
        pitch: f32,
        down_p: f32,
        hovered_idx: i32,
    ) -> usize {
        const STEP_ANGLE: f32 = 0.62;
        const CARD_ARC: f32 = 0.578;
        const CARD_HEIGHT: f32 = 0.315;

        let half_span = (SPIRAL_SLOTS as f32 * STEP_ANGLE) * 0.5;
        let span2 = half_span * 2.0;
        let esc_weight = (down_p / 0.16).min(1.0);
        let climb_theta = down_p * 16.2;

        let mut front_idx = 0usize;
        let mut best_front = f32::INFINITY;
        let cols = SEG_X + 1;
        let rows = SEG_Y + 1;

        for i in 0..SPIRAL_SLOTS {
            let raw = (i as f32 - SPIRAL_SLOTS as f32 * 0.5) * STEP_ANGLE + total_orbit;
            let theta_rest = (raw + half_span).rem_euclid(span2) - half_span;
            let theta_center = theta_rest - climb_theta;

            let dist_score = theta_rest.abs();
            if dist_score < best_front {
                best_front = dist_score;
                front_idx = i;
            }

            let target_hov = if down_p < 0.05 && hovered_idx == i as i32 { 1.0 } else { 0.0 };
            self.hover_vals[i] += (target_hov - self.hover_vals[i]) * (dt * 10.0).min(1.0);
            let hov = self.hover_vals[i];

            if theta_center < -10.6 {
                self.spiral_meta[i * 3] = 0.0;
                continue;
            }

            // Strict bottom-to-top spiral reveal (theta = +half_span is bottom, -half_span is top)
            let u_from_bottom = ((half_span - theta_rest) / span2).clamp(0.0, 1.0);
            let raw_tip = if u_from_bottom > reveal_span {
                0.0
            } else if u_from_bottom > reveal_span - 0.12 {
                (reveal_span - u_from_bottom) / 0.12
            } else {
                1.0
            };
            let end_taper = ((half_span - theta_rest.abs()) / 0.42).clamp(0.0, 1.0);
            let steady_fade = raw_tip * end_taper;
            let tip_fade = steady_fade + (1.0 - steady_fade) * esc_weight;
            let final_alpha = alpha * tip_fade;

            if final_alpha <= 0.01 {
                self.spiral_meta[i * 3] = 0.0;
                continue;
            }

            self.spiral_meta[i * 3] = 1.0;
            self.spiral_meta[i * 3 + 1] = final_alpha;
            self.spiral_meta[i * 3 + 2] = hov;

            let v_off = i * FLOATS_PER_CARD;
            let mut min_p = [f32::INFINITY; 3];
            let mut max_p = [f32::NEG_INFINITY; 3];
            let strip_h = CARD_HEIGHT * (1.0 + hov * 0.24);

            for iy in 0..rows {
                let v_frac = 0.5 - (iy as f32) / (SEG_Y as f32);
                let local_y = v_frac * strip_h;

                for ix in 0..cols {
                    let u_frac = (ix as f32) / (SEG_X as f32) - 0.5;
                    let th = theta_center + u_frac * CARD_ARC;

                    let rise = (-th - 1.5).max(0.0) * esc_weight;
                    let base_taper = (1.0 - th.abs() * 0.018 * (1.0 - esc_weight * 0.7)).max(0.82);
                    let climb_taper = (1.0 / (1.0 + rise * 0.11)).max(0.44);

                    let cur_rx = rx * base_taper * climb_taper + hov * 0.16;
                    let cur_rz = rz * base_taper * climb_taper.max(0.42) + hov * 0.2;
                    let sway_x = esc_weight * (th * 1.32).sin() * (rise * 0.2).min(1.05);

                    let (sin_t, cos_t) = th.sin_cos();
                    let x = cur_rx * sin_t + sway_x;
                    let z = cur_rz * cos_t;
                    let y = -pitch * th + rise.powf(1.16) * 0.34 + down_p * 1.42 + local_y;

                    let idx3 = v_off + (iy * cols + ix) * 3;
                    self.spiral_verts[idx3] = x;
                    self.spiral_verts[idx3 + 1] = y;
                    self.spiral_verts[idx3 + 2] = z;

                    min_p[0] = min_p[0].min(x);
                    min_p[1] = min_p[1].min(y);
                    min_p[2] = min_p[2].min(z);
                    max_p[0] = max_p[0].max(x);
                    max_p[1] = max_p[1].max(y);
                    max_p[2] = max_p[2].max(z);
                }
            }

            let cx = (min_p[0] + max_p[0]) * 0.5;
            let cy = (min_p[1] + max_p[1]) * 0.5;
            let cz = (min_p[2] + max_p[2]) * 0.5;
            let dx = max_p[0] - cx;
            let dy = max_p[1] - cy;
            let dz = max_p[2] - cz;
            let b4 = i * 4;
            self.spiral_bounds[b4] = cx;
            self.spiral_bounds[b4 + 1] = cy;
            self.spiral_bounds[b4 + 2] = cz;
            self.spiral_bounds[b4 + 3] = (dx * dx + dy * dy + dz * dz).sqrt();
        }

        front_idx
    }
}
