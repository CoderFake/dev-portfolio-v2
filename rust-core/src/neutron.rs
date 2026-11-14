use core::f32::consts::{PI, TAU};
use crate::math::{fbm3, Mat3, Rng};

#[inline]
fn lerp_rgb(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    let k = t.clamp(0.0, 1.0);
    [
        a[0] + (b[0] - a[0]) * k,
        a[1] + (b[1] - a[1]) * k,
        a[2] + (b[2] - a[2]) * k,
    ]
}

/// Generates a 3D Astrophysical Neutron Star Pulsar point-cloud:
/// - Super-dense white-cyan crust & polar caps (kind = 0.0)
/// - Twin collimated relativistic bipolar pulsar jets (kind = 1.0)
/// - 10 dipole magnetosphere field-line flux tubes (kind = 2.0)
/// - Differential spiral equatorial accretion disk (kind = 3.0)
pub fn build_neutron_star(
    pos: &mut [f32],
    meta_norm: &mut [f32],
    col: &mut [f32],
    scales: &mut [f32],
    opacities: &mut [f32],
    count: usize,
    rng: &mut Rng,
) {
    // Magnetic axis tilted ~22 deg relative to spin axis Y for authentic pulsar lighthouse precession
    let mag_tilt = Mat3::from_euler_xyz(0.35, 0.0, -0.24);
    let disk_tilt = Mat3::from_euler_xyz(0.07, 0.0, 0.04);

    let white_hot = [0.96, 0.99, 1.00];
    let ice_cyan = [0.34, 0.86, 1.00];
    let pulsar_violet = [0.48, 0.46, 1.00];
    let plasma_gold = [1.00, 0.68, 0.28];

    for i in 0..count {
        let pick = rng.f32() * 100.0;
        let b = i * 3;
        let phase = rng.f32();

        let (world_p, kind, param, c_rgb, sc, op) = if pick < 30.0 {
            // 1. Super-dense neutron core + glowing magnetic polar caps
            let d = rng.unit_dir();
            let gran = fbm3(d[0] * 3.4 + 1.1, d[1] * 3.4 - 0.7, d[2] * 3.4 + 2.3);
            let shell = if rng.f32() < 0.76 {
                1.24 + gran * 0.14
            } else {
                0.72 + rng.f32() * 0.50
            };
            let local_p = [d[0] * shell, d[1] * shell, d[2] * shell];
            let polar = d[1].abs().powf(2.4);
            let rgb = lerp_rgb(ice_cyan, white_hot, 0.42 + polar * 0.58);
            (
                mag_tilt.apply(local_p, 1.0),
                0.0,
                polar,
                rgb,
                0.68 + polar * 0.52 + rng.f32() * 0.25,
                0.88 + polar * 0.12,
            )
        } else if pick < 58.0 {
            // 2. Twin collimated relativistic bipolar synchrotron jets
            let sign = if rng.f32() < 0.5 { 1.0 } else { -1.0 };
            let u = rng.f32().powf(0.82);
            let y = sign * (1.20 + u * 5.05);
            let is_sheath = rng.f32() < 0.46;
            let (jx, jz) = if is_sheath {
                let strand = if rng.f32() < 0.5 { 0.0 } else { PI };
                let twist = u * 9.5 * sign + strand + rng.signed() * 0.36;
                let rad = 0.14 + u.powf(1.15) * 0.54;
                (rad * twist.cos(), rad * twist.sin())
            } else {
                let a = rng.f32() * TAU;
                let rad = rng.f32().sqrt() * (0.07 + u * 0.28);
                (rad * a.cos(), rad * a.sin())
            };
            let c_jet = if u < 0.35 {
                lerp_rgb(white_hot, ice_cyan, u / 0.35)
            } else {
                lerp_rgb(ice_cyan, pulsar_violet, (u - 0.35) / 0.65)
            };
            (
                mag_tilt.apply([jx, y, jz], 1.0),
                1.0,
                u,
                c_jet,
                (1.05 - u * 0.42) + rng.f32() * 0.30,
                (1.0 - u * 0.55).max(0.28),
            )
        } else if pick < 80.0 {
            // 3. Dipole magnetosphere field-line flux tubes: r = r_eq * sin^2(theta)
            let tube_idx = (rng.next_u64() % 10) as f32;
            let base_phi = (tube_idx / 10.0) * TAU + rng.signed() * 0.11;
            let shell_band = (rng.next_u64() % 3) as f32;
            let r_eq = 2.45 + shell_band * 0.82 + rng.signed() * 0.18;
            let theta = 0.24 + rng.f32() * (PI - 0.48);
            let sin_t = theta.sin();
            let cos_t = theta.cos();
            let r = r_eq * sin_t * sin_t;
            let tube_j = 0.065;
            let lx = r * sin_t * base_phi.cos() + rng.signed() * tube_j;
            let ly = r * cos_t + rng.signed() * tube_j;
            let lz = r * sin_t * base_phi.sin() + rng.signed() * tube_j;
            let t_norm = (theta - 0.24) / (PI - 0.48);
            let c_arc = if shell_band > 1.5 {
                lerp_rgb(ice_cyan, plasma_gold, (0.5 - (t_norm - 0.5).abs()) * 1.5)
            } else {
                lerp_rgb(white_hot, ice_cyan, (0.5 - (t_norm - 0.5).abs()) * 1.7)
            };
            (
                mag_tilt.apply([lx, ly, lz], 1.0),
                2.0,
                t_norm,
                c_arc,
                0.48 + rng.f32() * 0.42,
                0.72 + rng.f32() * 0.24,
            )
        } else {
            // 4. Relativistic equatorial accretion disk with 3 spiral shock arms
            let u = rng.f32();
            let rad = 1.95 + u.powf(0.88) * 2.75;
            let arm = ((rng.next_u64() % 3) as f32) * (TAU / 3.0);
            let angle = arm - rad * 1.35 + rng.signed() * (0.55 + u * 0.65);
            let thickness = (0.045 + u * 0.11) * rng.signed() * 2.0;
            let dx = rad * angle.cos();
            let dz = rad * angle.sin();
            let c_disk = if u < 0.4 {
                lerp_rgb(white_hot, ice_cyan, u / 0.4)
            } else {
                lerp_rgb(ice_cyan, plasma_gold, (u - 0.4) / 0.6)
            };
            (
                disk_tilt.apply([dx, thickness, dz], 1.0),
                3.0,
                u,
                c_disk,
                0.44 + (1.0 - u) * 0.46 + rng.f32() * 0.24,
                (0.86 - u * 0.38).max(0.32),
            )
        };

        pos[b] = world_p[0];
        pos[b + 1] = world_p[1];
        pos[b + 2] = world_p[2];

        meta_norm[b] = kind;
        meta_norm[b + 1] = param;
        meta_norm[b + 2] = phase;

        col[b] = c_rgb[0];
        col[b + 1] = c_rgb[1];
        col[b + 2] = c_rgb[2];

        scales[i] = sc;
        opacities[i] = op;
    }
}
