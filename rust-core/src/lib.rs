mod manifesto;
mod math;
mod neutron;
mod realtime;
mod shapes;

use std::sync::OnceLock;
use std::cell::UnsafeCell;
use manifesto::{ManifestoSim, MAX_MF_SPARKS};
use math::Rng;
use neutron::build_neutron_star;
use realtime::RealtimeState;
use shapes::{
    build_astronaut, build_neural_core, build_particle_attributes,
    build_planet_globe, build_rocket, build_satellite,
};

struct SyncCell<T>(UnsafeCell<T>);
unsafe impl<T> Sync for SyncCell<T> {}

struct CosmicBuffers {
    p1: Vec<f32>,
    p2: Vec<f32>,
    p3: Vec<f32>,
    p4: Vec<f32>,
    p5: Vec<f32>,
    normals: Vec<f32>,
    colors: Vec<f32>,
    scales: Vec<f32>,
    opacities: Vec<f32>,
    star_pos: Vec<f32>,
    star_norm: Vec<f32>,
    star_color: Vec<f32>,
    star_scale: Vec<f32>,
    star_opacity: Vec<f32>,
    neutron_count: usize,
    n_pos: Vec<f32>,
    n_norm: Vec<f32>,
    n_col: Vec<f32>,
    n_scale: Vec<f32>,
    n_opacity: Vec<f32>,
}

struct Engine {
    cosmic: Option<CosmicBuffers>,
    rt: RealtimeState,
    mf: ManifestoSim,
    rng: Rng,
}

static ENGINE: OnceLock<SyncCell<Engine>> = OnceLock::new();

#[inline]
fn eng() -> &'static mut Engine {
    let cell = ENGINE.get_or_init(|| {
        SyncCell(UnsafeCell::new(Engine {
            cosmic: None,
            rt: RealtimeState::new(),
            mf: ManifestoSim::new(),
            rng: Rng::new(0xC05E_1C20_26A1_7F33),
        }))
    });
    unsafe { &mut *cell.0.get() }
}

#[no_mangle]
pub extern "C" fn init_cosmic_buffers(particle_count: usize, star_count: usize, streak_count: usize) {
    let e = eng();
    let n3 = particle_count * 3;
    let s3 = star_count * 3;
    let n_cnt = (particle_count * 3) / 5;
    let nc3 = n_cnt * 3;
    let mut bufs = CosmicBuffers {
        p1: vec![0.0; n3],
        p2: vec![0.0; n3],
        p3: vec![0.0; n3],
        p4: vec![0.0; n3],
        p5: vec![0.0; n3],
        normals: vec![0.0; n3],
        colors: vec![0.0; n3],
        scales: vec![0.0; particle_count],
        opacities: vec![0.0; particle_count],
        star_pos: vec![0.0; s3],
        star_norm: vec![0.0; s3],
        star_color: vec![0.0; s3],
        star_scale: vec![0.0; star_count],
        star_opacity: vec![0.0; star_count],
        neutron_count: n_cnt,
        n_pos: vec![0.0; nc3],
        n_norm: vec![0.0; nc3],
        n_col: vec![0.0; nc3],
        n_scale: vec![0.0; n_cnt],
        n_opacity: vec![0.0; n_cnt],
    };

    build_rocket(&mut bufs.p1, particle_count, &mut e.rng);
    build_satellite(&mut bufs.p2, particle_count, &mut e.rng);
    build_neural_core(&mut bufs.p3, particle_count, &mut e.rng);
    build_planet_globe(&mut bufs.p4, particle_count, &mut e.rng);
    build_astronaut(&mut bufs.p5, particle_count, &mut e.rng);

    let mut dummy = [];
    build_particle_attributes(
        &mut bufs.normals,
        &mut bufs.colors,
        &mut bufs.scales,
        &mut bufs.opacities,
        particle_count,
        false,
        &mut dummy,
        &mut e.rng,
    );
    build_particle_attributes(
        &mut bufs.star_norm,
        &mut bufs.star_color,
        &mut bufs.star_scale,
        &mut bufs.star_opacity,
        star_count,
        true,
        &mut bufs.star_pos,
        &mut e.rng,
    );
    build_neutron_star(
        &mut bufs.n_pos,
        &mut bufs.n_norm,
        &mut bufs.n_col,
        &mut bufs.n_scale,
        &mut bufs.n_opacity,
        n_cnt,
        &mut e.rng,
    );

    e.rt.init_streaks(streak_count, &mut e.rng);
    e.cosmic = Some(bufs);
}

#[no_mangle]
pub extern "C" fn neutron_count() -> usize {
    eng().cosmic.as_ref().map_or(0, |c| c.neutron_count)
}

#[no_mangle]
pub extern "C" fn cosmic_buf_ptr(slot: u32) -> *const f32 {
    let e = eng();
    let Some(c) = e.cosmic.as_ref() else {
        return core::ptr::null();
    };
    match slot {
        0 => c.p1.as_ptr(),
        1 => c.p2.as_ptr(),
        2 => c.p3.as_ptr(),
        3 => c.p4.as_ptr(),
        4 => c.p5.as_ptr(),
        5 => c.normals.as_ptr(),
        6 => c.colors.as_ptr(),
        7 => c.scales.as_ptr(),
        8 => c.opacities.as_ptr(),
        9 => c.star_pos.as_ptr(),
        10 => c.star_norm.as_ptr(),
        11 => c.star_color.as_ptr(),
        12 => c.star_scale.as_ptr(),
        13 => c.star_opacity.as_ptr(),
        14 => e.rt.streak_colors.as_ptr(),
        15 => c.n_pos.as_ptr(),
        16 => c.n_norm.as_ptr(),
        17 => c.n_col.as_ptr(),
        18 => c.n_scale.as_ptr(),
        19 => c.n_opacity.as_ptr(),
        _ => core::ptr::null(),
    }
}

#[no_mangle]
pub extern "C" fn update_streaks(dt: f32, intensity: f32) -> f32 {
    eng().rt.update_streaks(dt, intensity)
}

#[no_mangle]
pub extern "C" fn streak_pos_ptr() -> *const f32 {
    eng().rt.streak_pos.as_ptr()
}

#[no_mangle]
pub extern "C" fn step_cosmic_stage(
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
) -> *const f32 {
    let e = eng();
    e.rt.step_cosmic_stage(
        dt,
        elapsed,
        scene_u,
        vel_smooth,
        trans_wave,
        cut_flash,
        cam_z,
        ptr_x,
        ptr_y,
        aspect,
    );
    e.rt.cosmic_out.as_ptr()
}

#[no_mangle]
pub extern "C" fn deform_spiral_batch(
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
    eng().rt.deform_spiral_batch(
        dt,
        total_orbit,
        reveal_span,
        alpha,
        rx,
        rz,
        pitch,
        down_p,
        hovered_idx,
    )
}

#[no_mangle]
pub extern "C" fn spiral_verts_ptr() -> *const f32 {
    eng().rt.spiral_verts.as_ptr()
}

#[no_mangle]
pub extern "C" fn spiral_meta_ptr() -> *const f32 {
    eng().rt.spiral_meta.as_ptr()
}

#[no_mangle]
pub extern "C" fn spiral_bounds_ptr() -> *const f32 {
    eng().rt.spiral_bounds.as_ptr()
}

#[no_mangle]
pub extern "C" fn mf_rest_input_ptr() -> *mut f32 {
    eng().mf.rest_in.as_mut_ptr()
}

#[no_mangle]
pub extern "C" fn mf_commit_glyphs(count: usize) {
    let e = eng();
    e.mf.commit_glyphs(count, &mut e.rng);
}

#[no_mangle]
pub extern "C" fn mf_reset_sim() {
    eng().mf.reset_state();
}

#[no_mangle]
pub extern "C" fn mf_trigger_shockwave(wx: f32, wy: f32, strength: f32) {
    eng().mf.trigger_shockwave(wx, wy, strength);
}

#[no_mangle]
pub extern "C" fn mf_step(
    dt: f32,
    seq_time: f32,
    exit_p: f32,
    ptr_wx: f32,
    ptr_wy: f32,
    ptr_active: u32,
) {
    eng().mf.step(dt, seq_time, exit_p, ptr_wx, ptr_wy, ptr_active != 0);
}

#[no_mangle]
pub extern "C" fn mf_glyph_out_ptr() -> *const f32 {
    eng().mf.out.as_ptr()
}

#[no_mangle]
pub extern "C" fn mf_spark_pos_ptr() -> *const f32 {
    eng().mf.spark_pos.as_ptr()
}

#[no_mangle]
pub extern "C" fn mf_spark_col_ptr() -> *const f32 {
    eng().mf.spark_col.as_ptr()
}

#[no_mangle]
pub extern "C" fn mf_spark_count() -> usize {
    MAX_MF_SPARKS
}
