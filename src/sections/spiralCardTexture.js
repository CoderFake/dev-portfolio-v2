import * as THREE from "three";

const HALO_THEMES = [
  {
    core0: "rgba(34, 18, 8, 0.78)",
    core1: "rgba(138, 62, 16, 0.88)",
    core2: "rgba(52, 22, 8, 0.82)",
    rail: "#ffb861",
    glow: "rgba(255, 172, 74, 0.42)",
    fg: "#fffaf2",
    accent: "#ffd599",
    pill: "rgba(255, 188, 102, 0.18)",
  },
  {
    core0: "rgba(10, 22, 52, 0.80)",
    core1: "rgba(28, 72, 168, 0.88)",
    core2: "rgba(12, 28, 68, 0.82)",
    rail: "#7cc0ff",
    glow: "rgba(96, 174, 255, 0.42)",
    fg: "#f4f9ff",
    accent: "#b5dcff",
    pill: "rgba(124, 192, 255, 0.18)",
  },
  {
    core0: "rgba(38, 30, 24, 0.78)",
    core1: "rgba(112, 88, 64, 0.86)",
    core2: "rgba(42, 32, 24, 0.80)",
    rail: "#fff0d4",
    glow: "rgba(255, 232, 190, 0.38)",
    fg: "#ffffff",
    accent: "#ffe7bd",
    pill: "rgba(255, 240, 212, 0.18)",
  },
  {
    core0: "rgba(44, 14, 14, 0.80)",
    core1: "rgba(148, 42, 24, 0.88)",
    core2: "rgba(54, 16, 12, 0.82)",
    rail: "#ff8c69",
    glow: "rgba(255, 118, 78, 0.42)",
    fg: "#fff6f2",
    accent: "#ffc2ad",
    pill: "rgba(255, 140, 105, 0.18)",
  },
  {
    core0: "rgba(14, 28, 68, 0.82)",
    core1: "rgba(126, 62, 22, 0.88)",
    core2: "rgba(22, 38, 86, 0.82)",
    rail: "#ffd188",
    glow: "rgba(255, 196, 110, 0.40)",
    fg: "#fffdf8",
    accent: "#9fd0ff",
    pill: "rgba(255, 209, 136, 0.17)",
  },
  {
    core0: "rgba(22, 16, 54, 0.80)",
    core1: "rgba(64, 48, 146, 0.88)",
    core2: "rgba(24, 20, 64, 0.82)",
    rail: "#a8a2ff",
    glow: "rgba(154, 146, 255, 0.40)",
    fg: "#f8f7ff",
    accent: "#d0ccff",
    pill: "rgba(168, 162, 255, 0.18)",
  },
];

function fitSingleLine(ctx, text, maxWidth) {
  const clean = String(text || "").toUpperCase().replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let cut = clean;
  while (cut.length > 4 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1).trimEnd();
  }
  return `${cut}…`;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function paintPosterCanvas(canvas, proj, serial, themeIdx) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, W, H);
  const th = HALO_THEMES[themeIdx % HALO_THEMES.length];

  const padX = 8;
  const padY = 10;
  const bandW = W - padX * 2;
  const bandH = H - padY * 2;
  const radius = bandH * 0.46;

  // 1. Translucent Cosmic Halo Ribbon Body ("ria quang" orbital plasma strip)
  roundRectPath(ctx, padX, padY, bandW, bandH, radius);
  ctx.save();
  ctx.clip();

  const horizGrad = ctx.createLinearGradient(0, 0, W, 0);
  horizGrad.addColorStop(0, th.core0);
  horizGrad.addColorStop(0.46, th.core1);
  horizGrad.addColorStop(1, th.core2);
  ctx.fillStyle = horizGrad;
  ctx.fillRect(0, 0, W, H);

  // Top & bottom internal luminous plasma corona bloom
  const rimBloom = ctx.createLinearGradient(0, padY, 0, H - padY);
  rimBloom.addColorStop(0, th.glow);
  rimBloom.addColorStop(0.24, "rgba(255, 255, 255, 0.03)");
  rimBloom.addColorStop(0.76, "rgba(255, 255, 255, 0.03)");
  rimBloom.addColorStop(1, th.glow);
  ctx.fillStyle = rimBloom;
  ctx.fillRect(0, 0, W, H);

  // Anisotropic solar-flare streak across center of the strip
  const streak = ctx.createRadialGradient(W * 0.42, H * 0.5, 8, W * 0.42, H * 0.5, W * 0.48);
  streak.addColorStop(0, "rgba(255, 255, 255, 0.20)");
  streak.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = streak;
  ctx.fillRect(0, 0, W, H);

  const cy = H * 0.5;
  ctx.textBaseline = "middle";

  // 2. Left Serial Orbit Pill + Glowing Core Dot
  roundRectPath(ctx, 30, cy - 30, 102, 60, 30);
  ctx.fillStyle = th.pill;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(54, cy, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = th.rail;
  ctx.fill();

  ctx.fillStyle = th.accent;
  ctx.textAlign = "left";
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(String(serial).padStart(2, "0"), 70, cy + 1);

  // 3. Right Primary Stack / Badge Tag + Inspect Vector Arrow (↗)
  const rawTag =
    (Array.isArray(proj.stack) && proj.stack[0]) ||
    String(proj.badge || "").split("/")[0]?.trim() ||
    "AI";
  const tagText = String(rawTag).toUpperCase().slice(0, 14);
  ctx.font = '600 24px "JetBrains Mono", monospace';
  const tagW = Math.min(220, ctx.measureText(tagText).width + 40);
  const arrowX = W - 64;
  const tagX = arrowX - tagW - 22;

  roundRectPath(ctx, tagX, cy - 27, tagW, 54, 27);
  ctx.fillStyle = th.pill;
  ctx.fill();
  ctx.fillStyle = th.accent;
  ctx.textAlign = "center";
  ctx.fillText(tagText, tagX + tagW * 0.5, cy + 1);

  ctx.strokeStyle = th.fg;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(arrowX, cy + 12);
  ctx.lineTo(arrowX + 24, cy - 12);
  ctx.moveTo(arrowX + 7, cy - 12);
  ctx.lineTo(arrowX + 24, cy - 12);
  ctx.lineTo(arrowX + 24, cy + 5);
  ctx.stroke();

  // 4. Crisp High-Contrast Single-Line Project Title
  const titleX = 152;
  const maxTitleW = Math.max(220, tagX - titleX - 24);
  ctx.textAlign = "left";
  ctx.font = '700 44px "Oswald", "Montserrat", sans-serif';
  const titleLine = fitSingleLine(ctx, proj.title, maxTitleW);
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = th.fg;
  ctx.fillText(titleLine, titleX, cy + 2);
  ctx.shadowBlur = 0;

  ctx.restore();

  // 5. Luminous Orbital Rim Rails (Top & Bottom Energy Border)
  roundRectPath(ctx, padX + 1, padY + 1, bandW - 2, bandH - 2, radius);
  ctx.strokeStyle = th.rail;
  ctx.lineWidth = 4.2;
  ctx.stroke();
}

export function updateProjectPosterTexture(tex, proj, serial, themeIdx) {
  if (!tex?.image) return;
  paintPosterCanvas(tex.image, proj, serial, themeIdx);
  tex.needsUpdate = true;
}

export function createProjectPosterTexture(proj, serial, themeIdx, maxAnisotropy = 4) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  paintPosterCanvas(canvas, proj, serial, themeIdx);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;

  let disposed = false;
  const origDispose = tex.dispose.bind(tex);
  tex.dispose = () => {
    disposed = true;
    origDispose();
  };

  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return;
      paintPosterCanvas(canvas, proj, serial, themeIdx);
      tex.needsUpdate = true;
    });
  }

  return tex;
}
