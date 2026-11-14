use core::f32::consts::{PI, TAU};

pub struct Rng(u64);

impl Rng {
    #[inline]
    pub fn new(seed: u64) -> Self {
        Self(if seed == 0 { 0x9E37_79B9_7F4A_7C15 } else { seed })
    }

    #[inline]
    pub fn next_u64(&mut self) -> u64 {
        let mut x = self.0;
        x ^= x >> 12;
        x ^= x << 25;
        x ^= x >> 27;
        self.0 = x;
        x.wrapping_mul(0x2545_F491_4F6C_DD1D)
    }

    #[inline]
    pub fn f32(&mut self) -> f32 {
        ((self.next_u64() >> 40) as u32 as f32) * (1.0 / 16_777_216.0)
    }

    #[inline]
    pub fn signed(&mut self) -> f32 {
        self.f32() - 0.5
    }

    #[inline]
    pub fn unit_dir(&mut self) -> [f32; 3] {
        let z = self.f32() * 2.0 - 1.0;
        let a = self.f32() * TAU;
        let r = (1.0 - z * z).max(0.0).sqrt();
        [r * a.cos(), r * a.sin(), z]
    }
}

#[derive(Clone, Copy)]
pub struct Mat3 {
    pub m: [[f32; 3]; 3],
}

impl Mat3 {
    pub fn from_euler_xyz(rx: f32, ry: f32, rz: f32) -> Self {
        let (sx, cx) = rx.sin_cos();
        let (sy, cy) = ry.sin_cos();
        let (sz, cz) = rz.sin_cos();
        Self {
            m: [
                [cy * cz, -cy * sz, sy],
                [sx * sy * cz + cx * sz, -sx * sy * sz + cx * cz, -sx * cy],
                [-cx * sy * cz + sx * sz, cx * sy * sz + sx * cz, cx * cy],
            ],
        }
    }

    #[inline]
    pub fn apply(&self, p: [f32; 3], scale: f32) -> [f32; 3] {
        [
            (self.m[0][0] * p[0] + self.m[0][1] * p[1] + self.m[0][2] * p[2]) * scale,
            (self.m[1][0] * p[0] + self.m[1][1] * p[1] + self.m[1][2] * p[2]) * scale,
            (self.m[2][0] * p[0] + self.m[2][1] * p[1] + self.m[2][2] * p[2]) * scale,
        ]
    }
}

#[inline]
pub fn rot_x(p: [f32; 3], a: f32) -> [f32; 3] {
    let (s, c) = a.sin_cos();
    [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]
}

#[inline]
pub fn rot_y(p: [f32; 3], a: f32) -> [f32; 3] {
    let (s, c) = a.sin_cos();
    [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]
}

#[inline]
pub fn rot_z(p: [f32; 3], a: f32) -> [f32; 3] {
    let (s, c) = a.sin_cos();
    [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]
}

#[inline]
pub fn add3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
fn hash3(x: f32, y: f32, z: f32) -> f32 {
    let s = (x * 127.1 + y * 311.7 + z * 74.7).sin() * 43_758.547;
    s - s.floor()
}

pub fn fbm3(x: f32, y: f32, z: f32) -> f32 {
    let mut v = 0.0;
    let mut amp = 0.5;
    let mut freq = 1.0;
    for _ in 0..4 {
        let sx = x * freq;
        let sy = y * freq;
        let sz = z * freq;
        let ix = sx.floor();
        let iy = sy.floor();
        let iz = sz.floor();
        let fx = sx - ix;
        let fy = sy - iy;
        let fz = sz - iz;
        let ux = fx * fx * (3.0 - 2.0 * fx);
        let uy = fy * fy * (3.0 - 2.0 * fy);
        let uz = fz * fz * (3.0 - 2.0 * fz);

        let n000 = hash3(ix, iy, iz);
        let n100 = hash3(ix + 1.0, iy, iz);
        let n010 = hash3(ix, iy + 1.0, iz);
        let n110 = hash3(ix + 1.0, iy + 1.0, iz);
        let n001 = hash3(ix, iy, iz + 1.0);
        let n101 = hash3(ix + 1.0, iy, iz + 1.0);
        let n011 = hash3(ix, iy + 1.0, iz + 1.0);
        let n111 = hash3(ix + 1.0, iy + 1.0, iz + 1.0);

        let nx00 = n000 + (n100 - n000) * ux;
        let nx10 = n010 + (n110 - n010) * ux;
        let nx01 = n001 + (n101 - n001) * ux;
        let nx11 = n011 + (n111 - n011) * ux;
        let nxy0 = nx00 + (nx10 - nx00) * uy;
        let nxy1 = nx01 + (nx11 - nx01) * uy;

        v += (nxy0 + (nxy1 - nxy0) * uz) * amp;
        freq *= 2.05;
        amp *= 0.5;
    }
    v
}

#[inline]
pub fn sample_torus(rng: &mut Rng, major: f32, tube: f32) -> [f32; 3] {
    let u = rng.f32() * TAU;
    let v = rng.f32() * TAU;
    let r = major + tube * v.cos();
    [r * u.cos(), r * u.sin(), tube * v.sin()]
}

#[inline]
pub fn sample_cylinder(rng: &mut Rng, r_top: f32, r_bot: f32, h: f32) -> [f32; 3] {
    let t = rng.f32();
    let r = r_bot + (r_top - r_bot) * t;
    let a = rng.f32() * TAU;
    [r * a.cos(), (t - 0.5) * h, r * a.sin()]
}

#[inline]
pub fn sample_capsule(rng: &mut Rng, rad: f32, len: f32) -> [f32; 3] {
    if rng.f32() < 0.66 {
        sample_cylinder(rng, rad, rad, len)
    } else {
        let d = rng.unit_dir();
        let sign = if d[1] >= 0.0 { 1.0 } else { -1.0 };
        [d[0] * rad, d[1] * rad + sign * len * 0.5, d[2] * rad]
    }
}

#[inline]
pub fn sample_box(rng: &mut Rng, wx: f32, hy: f32, dz: f32) -> [f32; 3] {
    let a_xy = wx * hy;
    let a_yz = hy * dz;
    let a_xz = wx * dz;
    let pick = rng.f32() * (a_xy + a_yz + a_xz);
    let side = if rng.f32() < 0.5 { -0.5 } else { 0.5 };
    if pick < a_xy {
        [rng.signed() * wx, rng.signed() * hy, side * dz]
    } else if pick < a_xy + a_yz {
        [side * wx, rng.signed() * hy, rng.signed() * dz]
    } else {
        [rng.signed() * wx, side * hy, rng.signed() * dz]
    }
}

pub fn sample_lathe(rng: &mut Rng, profile: &[[f32; 2]], weights: &[f32], total_w: f32) -> [f32; 3] {
    let target = rng.f32() * total_w;
    let mut acc = 0.0;
    let mut seg = 0;
    for (i, &w) in weights.iter().enumerate() {
        acc += w;
        if target <= acc {
            seg = i;
            break;
        }
    }
    let t = rng.f32();
    let p0 = profile[seg];
    let p1 = profile[seg + 1];
    let r = p0[0] + (p1[0] - p0[0]) * t;
    let y = p0[1] + (p1[1] - p0[1]) * t;
    let a = rng.f32() * TAU;
    [r * a.cos(), y, r * a.sin()]
}

pub fn lathe_weights(profile: &[[f32; 2]]) -> (Vec<f32>, f32) {
    let mut w = Vec::with_capacity(profile.len().saturating_sub(1));
    let mut sum = 0.0;
    for i in 0..profile.len().saturating_sub(1) {
        let dr = profile[i + 1][0] - profile[i][0];
        let dy = profile[i + 1][1] - profile[i][1];
        let len = (dr * dr + dy * dy).sqrt();
        let r_mid = ((profile[i][0] + profile[i + 1][0]) * 0.5).max(0.08);
        let area = PI * r_mid * len;
        w.push(area);
        sum += area;
    }
    (w, sum.max(1e-4))
}

pub fn shuffle_xyz(buf: &mut [f32], count: usize, rng: &mut Rng) {
    if count < 2 {
        return;
    }
    for i in (1..count).rev() {
        let j = (rng.next_u64() as usize) % (i + 1);
        let ai = i * 3;
        let bj = j * 3;
        buf.swap(ai, bj);
        buf.swap(ai + 1, bj + 1);
        buf.swap(ai + 2, bj + 2);
    }
}
