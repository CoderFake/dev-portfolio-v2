use core::f32::consts::{FRAC_PI_2, FRAC_PI_4, PI};
use crate::math::{
    add3, fbm3, lathe_weights, rot_x, rot_y, rot_z, sample_box, sample_capsule,
    sample_cylinder, sample_lathe, sample_torus, shuffle_xyz, Mat3, Rng,
};

const PALETTE: [[f32; 3]; 4] = [
    [0.9569, 0.5490, 0.0941], // #f48c18
    [0.2510, 0.5373, 0.8667], // #4089dd
    [0.2000, 0.2784, 0.5451], // #33478B
    [0.9255, 0.5765, 0.3294], // #EC9354
];

#[inline]
fn write_pt(out: &mut [f32], idx: usize, p: [f32; 3], jitter: f32, rng: &mut Rng, mat: &Mat3, sc: f32) {
    let jp = [
        p[0] + rng.signed() * jitter,
        p[1] + rng.signed() * jitter,
        p[2] + rng.signed() * jitter,
    ];
    let tp = mat.apply(jp, sc);
    let b = idx * 3;
    out[b] = tp[0];
    out[b + 1] = tp[1];
    out[b + 2] = tp[2];
}

pub fn build_rocket(out: &mut [f32], count: usize, rng: &mut Rng) {
    const PROF: [[f32; 2]; 14] = [
        [0.0, 4.55], [0.32, 4.05], [0.68, 3.35], [1.04, 2.45],
        [1.32, 1.45], [1.45, 0.35], [1.42, -0.75], [1.28, -1.85],
        [1.06, -2.85], [0.82, -3.55], [0.58, -3.72], [0.86, -4.35],
        [0.96, -4.65], [0.0, -4.65],
    ];
    let (lw, lsum) = lathe_weights(&PROF);
    let mat = Mat3::from_euler_xyz(0.24, -0.36, 0.74);

    for i in 0..count {
        let r = rng.f32() * 100.0;
        let (p, jit) = if r < 52.0 {
            (sample_lathe(rng, &PROF, &lw, lsum), 0.03)
        } else if r < 62.0 {
            let t = sample_torus(rng, 0.62, 0.12);
            ([t[0], t[1] + 1.25, t[2] + 1.32], 0.02)
        } else if r < 70.0 {
            let d = rng.unit_dir();
            ([d[0] * 0.56, d[1] * 0.56 + 1.25, d[2] * 0.235 + 1.26], 0.02)
        } else if r < 73.0 {
            let t = rot_x(sample_torus(rng, 1.12, 0.055), FRAC_PI_2);
            ([t[0], t[1] + 2.25, t[2]], 0.01)
        } else if r < 76.0 {
            let t = rot_x(sample_torus(rng, 1.12, 0.055), FRAC_PI_2);
            ([t[0], t[1] - 2.55, t[2]], 0.01)
        } else if r < 96.0 {
            let fin_idx = ((r - 76.0) * 0.2) as usize % 4;
            let u = rng.f32();
            let v = rng.f32();
            let top_x = (1.0 - u) * (1.0 - u) * 0.95 + 2.0 * (1.0 - u) * u * 2.25 + u * u * 2.55;
            let top_y = (1.0 - u) * (1.0 - u) * (-1.55) + 2.0 * (1.0 - u) * u * (-2.25) + u * u * (-3.85);
            let bot_x = (1.0 - u) * (1.0 - u) * 0.78 + 2.0 * (1.0 - u) * u * 1.65 + u * u * 2.38;
            let bot_y = (1.0 - u) * (1.0 - u) * (-3.55) + 2.0 * (1.0 - u) * u * (-4.15) + u * u * (-4.75);
            let fx = bot_x + (top_x - bot_x) * v;
            let fy = bot_y + (top_y - bot_y) * v;
            let fz = rng.signed() * 0.16;
            let angle = (fin_idx as f32) * FRAC_PI_2 + FRAC_PI_4;
            (rot_y([fx, fy, fz], angle), 0.02)
        } else {
            let c = rot_x(sample_cylinder(rng, 0.0, 0.72, 1.55), PI);
            ([c[0], c[1] - 5.35, c[2]], 0.12)
        };
        write_pt(out, i, p, jit, rng, &mat, 0.96);
    }
    shuffle_xyz(out, count, rng);
}

pub fn build_satellite(out: &mut [f32], count: usize, rng: &mut Rng) {
    let mut dish = [[0.0f32; 2]; 15];
    for (i, item) in dish.iter_mut().enumerate() {
        let r = (i as f32 / 14.0) * 1.85;
        *item = [r, 3.2 + r * r * 0.24];
    }
    let (dw, dsum) = lathe_weights(&dish);
    let mat = Mat3::from_euler_xyz(0.38, 0.42, -0.68);

    for i in 0..count {
        let r = rng.f32() * 104.0;
        let (p, jit) = if r < 26.0 {
            (sample_cylinder(rng, 1.02, 1.12, 3.1), 0.03)
        } else if r < 40.0 {
            let c = sample_cylinder(rng, 0.76, 0.92, 1.9);
            ([c[0], c[1] + 2.25, c[2]], 0.02)
        } else if r < 56.0 {
            (sample_lathe(rng, &dish, &dw, dsum), 0.02)
        } else if r < 60.0 {
            let c = sample_cylinder(rng, 0.08, 0.16, 1.35);
            ([c[0], c[1] + 3.85, c[2]], 0.01)
        } else if r < 66.0 {
            let dir = if r < 63.0 { -1.0 } else { 1.0 };
            let c = rot_z(sample_cylinder(rng, 0.09, 0.09, 4.8), FRAC_PI_2);
            ([c[0] + dir * 2.9, c[1] + 0.1, c[2]], 0.01)
        } else if r < 100.0 {
            let slot = ((r - 66.0) / 8.5) as usize % 4;
            let dir = if slot < 2 { -1.0 } else { 1.0 };
            let seg = (slot % 2) as f32;
            let b = rot_x(sample_box(rng, 1.95, 1.55, 0.08), 0.32);
            ([b[0] + dir * (2.35 + seg * 2.15), b[1] + 0.1, b[2]], 0.025)
        } else {
            let t = rot_x(sample_torus(rng, 0.95, 0.1), FRAC_PI_2);
            ([t[0], t[1] - 1.65, t[2]], 0.02)
        };
        write_pt(out, i, p, jit, rng, &mat, 0.92);
    }
    shuffle_xyz(out, count, rng);
}

pub fn build_neural_core(out: &mut [f32], count: usize, rng: &mut Rng) {
    let halo_a = Mat3::from_euler_xyz(1.5708 + 0.16, 0.0, -0.075);
    let halo_b = Mat3::from_euler_xyz(1.5708 + 0.24, 0.12, -0.14);
    let mat = Mat3::from_euler_xyz(0.08, -0.22, 0.05);

    for i in 0..count {
        let r = rng.f32() * 100.0;
        let (p, jit) = if r < 60.0 {
            let d = rng.unit_dir();
            let n = fbm3(d[0] * 2.3 + 0.9, d[1] * 2.3 - 1.3, d[2] * 2.3 + 2.1);
            let rad = 3.42 + n * 0.36;
            ([d[0] * rad, d[1] * rad, d[2] * rad], 0.05)
        } else if r < 82.0 {
            let d = rng.unit_dir();
            let rad = 1.75 + rng.f32() * 1.45;
            ([d[0] * rad, d[1] * rad, d[2] * rad], 0.045)
        } else if r < 92.0 {
            (halo_a.apply(sample_torus(rng, 4.02, 0.075), 1.0), 0.035)
        } else {
            (halo_b.apply(sample_torus(rng, 4.38, 0.065), 1.0), 0.035)
        };
        write_pt(out, i, p, jit, rng, &mat, 1.0);
    }
    shuffle_xyz(out, count, rng);
}

pub fn build_planet_globe(out: &mut [f32], count: usize, rng: &mut Rng) {
    let ring_mat = Mat3::from_euler_xyz(1.18, 0.25, -0.32);
    let mat = Mat3::from_euler_xyz(-0.22, -0.45, 0.16);

    for i in 0..count {
        let r = rng.f32() * 100.0;
        let (p, jit) = if r < 64.0 {
            let d = rng.unit_dir();
            let n = fbm3(d[0] * 2.1 + 1.7, d[1] * 2.1 - 0.8, d[2] * 2.1 + 3.1);
            let elev = if n > 0.51 { 0.18 + (n - 0.51) * 0.65 } else { 0.0 };
            let rad = 3.75 + elev;
            ([d[0] * rad, d[1] * rad, d[2] * rad], 0.035)
        } else if r < 92.0 {
            let mut chosen = [0.0f32; 3];
            for _ in 0..10 {
                let d = rng.unit_dir();
                let n = fbm3(d[0] * 2.1 + 1.7, d[1] * 2.1 - 0.8, d[2] * 2.1 + 3.1);
                chosen = [d[0] * 3.92, d[1] * 3.92, d[2] * 3.92];
                if n > 0.5 {
                    break;
                }
            }
            (chosen, 0.03)
        } else {
            (ring_mat.apply(sample_torus(rng, 4.65, 0.045), 1.0), 0.02)
        };
        write_pt(out, i, p, jit, rng, &mat, 1.02);
    }
    shuffle_xyz(out, count, rng);
}

pub fn build_astronaut(out: &mut [f32], count: usize, rng: &mut Rng) {
    const BLOSSOMS: [[f32; 4]; 6] = [
        [-2.25, 2.52, 0.62, 0.34],
        [-1.85, 2.42, 0.78, 0.28],
        [-2.58, 2.35, 0.48, 0.30],
        [-2.15, 2.78, 0.42, 0.29],
        [-1.92, 2.66, 0.35, 0.26],
        [-2.46, 2.62, 0.78, 0.27],
    ];
    let mat = Mat3::from_euler_xyz(0.06, 0.22, -0.05);

    for i in 0..count {
        let r = rng.f32() * 102.5;
        let (p, jit) = if r < 22.0 {
            let d = rng.unit_dir();
            ([d[0] * 1.477, d[1] * 1.392 + 2.25, d[2] * 1.448], 0.025)
        } else if r < 29.0 {
            let t = sample_torus(rng, 0.92, 0.11);
            ([t[0] * 1.12, t[1] * 0.82 + 2.22, t[2] * 0.55 + 1.04], 0.015)
        } else if r < 32.5 {
            let t = rot_x(sample_torus(rng, 0.88, 0.12), FRAC_PI_2);
            ([t[0], t[1] + 0.95, t[2]], 0.015)
        } else if r < 52.5 {
            let c = sample_capsule(rng, 1.04, 1.35);
            ([c[0] * 1.08, c[1] - 0.05, c[2] * 0.86], 0.025)
        } else if r < 56.0 {
            add_jit(sample_box(rng, 0.82, 0.66, 0.28), [0.0, 0.18, 0.92], 0.015)
        } else if r < 64.0 {
            add_jit(sample_box(rng, 1.55, 1.95, 0.72), [0.0, 0.15, -0.95], 0.025)
        } else if r < 70.0 {
            let c = rot_z(rot_x(sample_capsule(rng, 0.36, 1.35), 0.24), -0.58);
            (add3(c, [1.52, 0.12, 0.18]), 0.02)
        } else if r < 76.5 {
            let c = rot_z(rot_x(sample_capsule(rng, 0.36, 1.45), -0.32), 0.88);
            (add3(c, [-1.52, 0.92, 0.36]), 0.02)
        } else if r < 81.0 {
            let c = rot_z(sample_cylinder(rng, 0.0, 0.54, 1.35), PI + 0.22);
            (add3(c, [-2.12, 1.72, 0.58]), 0.025)
        } else if r < 90.0 {
            let bi = ((r - 81.0) / 1.5) as usize % 6;
            let bl = BLOSSOMS[bi];
            let d = rng.unit_dir();
            ([bl[0] + d[0] * bl[3], bl[1] + d[1] * bl[3], bl[2] + d[2] * bl[3]], 0.03)
        } else if r < 96.5 {
            let c = rot_z(rot_x(sample_capsule(rng, 0.42, 1.45), -0.22), 0.14);
            (add3(c, [0.58, -1.92, 0.15]), 0.02)
        } else if r < 99.5 {
            let c = rot_z(rot_x(sample_capsule(rng, 0.42, 1.45), 0.28), -0.16);
            (add3(c, [-0.56, -1.85, 0.28]), 0.02)
        } else if r < 101.0 {
            let b = rot_x(sample_box(rng, 0.68, 0.48, 0.98), 0.2);
            (add3(b, [0.68, -2.85, 0.42]), 0.02)
        } else {
            let b = rot_x(sample_box(rng, 0.68, 0.48, 0.98), 0.35);
            (add3(b, [-0.68, -2.72, 0.65]), 0.02)
        };
        write_pt(out, i, p, jit, rng, &mat, 0.96);
    }
    shuffle_xyz(out, count, rng);
}

#[inline]
fn add_jit(a: [f32; 3], b: [f32; 3], jit: f32) -> ([f32; 3], f32) {
    (add3(a, b), jit)
}

pub fn build_particle_attributes(
    normals: &mut [f32],
    colors: &mut [f32],
    scales: &mut [f32],
    opacities: &mut [f32],
    count: usize,
    is_starfield: bool,
    star_pos: &mut [f32],
    rng: &mut Rng,
) {
    for i in 0..count {
        let b = i * 3;
        if is_starfield {
            let sd = rng.unit_dir();
            let eq_flatten = if i % 2 == 0 { 0.34 } else { 1.0 };
            let srad = 9.8 + rng.f32() * 22.0;
            star_pos[b] = sd[0] * srad * 1.25;
            star_pos[b + 1] = sd[1] * srad * eq_flatten;
            star_pos[b + 2] = sd[2] * srad * 1.25;
            opacities[i] = 0.65 + rng.f32() * 0.35;
            scales[i] = 0.42 + rng.f32() * 1.65;
        } else {
            opacities[i] = 1.0;
            scales[i] = rng.f32();
        }
        let d = rng.unit_dir();
        normals[b] = d[0];
        normals[b + 1] = d[1];
        normals[b + 2] = d[2];
        let c = PALETTE[i % 4];
        colors[b] = c[0];
        colors[b + 1] = c[1];
        colors[b + 2] = c[2];
    }
}
