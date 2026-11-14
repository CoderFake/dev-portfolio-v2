import * as THREE from "three";

export const MF_CAM_FOV = 45;
export const MF_CAM_Z = 11.5;

const ATLAS_W = 2048;
const ATLAS_H = 2048;
const PAD_X = 28;
const ROW_H = 224;

const STYLE_SPEC = {
  solid: { px: 132, font: '700 132px "Oswald", sans-serif', mode: "solid", color: "#f7fbff" },
  outline: { px: 132, font: '700 132px "Oswald", sans-serif', mode: "outline", stroke: "#8be2ff" },
  opGold: { px: 132, font: '700 132px "Oswald", sans-serif', mode: "solid", color: "#ffb85c" },
  opCyan: { px: 132, font: '700 132px "Oswald", sans-serif', mode: "solid", color: "#7ce0ff" },
  gold: { px: 138, font: '700 138px "Oswald", sans-serif', mode: "gold" },
  cyan: { px: 138, font: '700 138px "Oswald", sans-serif', mode: "cyan" },
  metaTitle: { px: 96, font: '600 96px "Oswald", sans-serif', mode: "solid", color: "#edf5ff" },
  metaSub: { px: 72, font: '500 72px "JetBrains Mono", monospace', mode: "solid", color: "#a4bedd" },
};

function drawStyledGlyph(ctx, ch, styleKey, cx, baselineY) {
  const spec = STYLE_SPEC[styleKey] || STYLE_SPEC.solid;
  ctx.save();
  ctx.font = spec.font;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";

  ctx.shadowColor = "rgba(2, 6, 15, 0.92)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;

  if (spec.mode === "outline") {
    ctx.fillStyle = "rgba(6, 14, 28, 0.76)";
    ctx.fillText(ch, cx, baselineY);
    ctx.lineWidth = 4.8;
    ctx.strokeStyle = spec.stroke;
    ctx.strokeText(ch, cx, baselineY);
    ctx.restore();
    return;
  }

  ctx.lineWidth = (spec.px || 132) >= 120 ? 6.0 : 4.2;
  ctx.strokeStyle = "rgba(3, 8, 18, 0.86)";
  ctx.strokeText(ch, cx, baselineY);

  if (spec.mode === "gold") {
    const g = ctx.createLinearGradient(0, baselineY - 120, 0, baselineY + 12);
    g.addColorStop(0, "#fff6dc");
    g.addColorStop(0.52, "#ffc164");
    g.addColorStop(1, "#ea861e");
    ctx.fillStyle = g;
    ctx.fillText(ch, cx, baselineY);
    ctx.restore();
    return;
  }

  if (spec.mode === "cyan") {
    const g = ctx.createLinearGradient(0, baselineY - 120, 0, baselineY + 12);
    g.addColorStop(0, "#f2fcff");
    g.addColorStop(0.52, "#87e4ff");
    g.addColorStop(1, "#3ca2ff");
    ctx.fillStyle = g;
    ctx.fillText(ch, cx, baselineY);
    ctx.restore();
    return;
  }

  ctx.fillStyle = spec.color;
  ctx.fillText(ch, cx, baselineY);
  ctx.restore();
}

function buildAtlasCells(tokens) {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);

  const cellMap = new Map();
  let curX = 16;
  let curY = 16;

  for (let i = 0; i < tokens.length; i++) {
    const { ch, style } = tokens[i];
    if (ch === " ") continue;
    const key = `${style}::${ch}`;
    if (cellMap.has(key)) continue;

    const spec = STYLE_SPEC[style] || STYLE_SPEC.solid;
    ctx.font = spec.font;
    const m = ctx.measureText(ch);
    const adv = Math.max(28, Math.ceil(m.width));
    const cellW = adv + PAD_X * 2;
    const cellH = ROW_H;

    if (curX + cellW > ATLAS_W - 16) {
      curX = 16;
      curY += ROW_H + 8;
    }

    const cx = curX + cellW * 0.5;
    const baselineY = curY + cellH * 0.5 + (spec.px || 132) * 0.36;
    drawStyledGlyph(ctx, ch, style, cx, baselineY);

    cellMap.set(key, {
      adv,
      cellW,
      cellH,
      u0: curX / ATLAS_W,
      u1: (curX + cellW) / ATLAS_W,
      vTop: 1 - curY / ATLAS_H,
      vBot: 1 - (curY + cellH) / ATLAS_H,
    });

    curX += cellW + 10;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  return { texture, cellMap };
}

function expandRuns(runs) {
  const list = [];
  for (let r = 0; r < runs.length; r++) {
    const { text, style, group = 0, spaceMul = 0.34, track = 0.03 } = runs[r];
    const chars = Array.from(String(text || "").normalize("NFC"));
    for (let i = 0; i < chars.length; i++) {
      list.push({ ch: chars[i], style, group, spaceMul, track });
    }
  }
  return list;
}

function layoutLine(items, cellMap, targetCapH, maxW, centerY, zArc = 0.02) {
  const refPx = STYLE_SPEC[items[0]?.style]?.px || 132;
  let unitScale = targetCapH / refPx;

  const measureTotal = (sc) => {
    let w = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.ch === " ") {
        w += refPx * it.spaceMul * sc;
      } else {
        const cell = cellMap.get(`${it.style}::${it.ch}`);
        w += ((cell ? cell.adv : 64) + refPx * it.track) * sc;
      }
    }
    return w;
  };

  let totalW = measureTotal(unitScale);
  if (totalW > maxW && totalW > 0.001) {
    unitScale *= maxW / totalW;
    totalW = maxW;
  }

  let cursorX = -totalW * 0.5;
  const placed = [];

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.ch === " ") {
      cursorX += refPx * it.spaceMul * unitScale;
      continue;
    }
    const cell = cellMap.get(`${it.style}::${it.ch}`);
    if (!cell) continue;
    const advW = cell.adv * unitScale;
    const quadW = cell.cellW * unitScale;
    const quadH = cell.cellH * unitScale;
    const tx = cursorX + advW * 0.5;
    const tz = Math.min(0.62, tx * tx * zArc);

    placed.push({
      ch: it.ch,
      style: it.style,
      group: it.group,
      tx,
      ty: centerY,
      tz,
      quadW,
      quadH,
      uvRect: [cell.u0, cell.vBot, cell.u1, cell.vTop],
    });

    cursorX += advW + refPx * it.track * unitScale;
  }

  return { placed, totalW, capH: refPx * unitScale };
}

function layoutKpiBlock(valStr, valStyle, valGroup, titleStr, subStr, cellMap, centerX, centerY, maxBlockW, isMobile) {
  const valItems = expandRuns([{ text: valStr, style: valStyle, group: valGroup, track: 0.02 }]);
  const titleItems = expandRuns([{ text: titleStr, style: "metaTitle", group: 4, spaceMul: 0.28, track: 0.04 }]);
  const subItems = expandRuns([{ text: subStr, style: "metaSub", group: 5, spaceMul: 0.26, track: 0.03 }]);

  const valCap = isMobile ? 0.64 : 1.02;
  const titleCap = isMobile ? 0.24 : 0.31;
  const subCap = isMobile ? 0.16 : 0.20;

  const vLine = layoutLine(valItems, cellMap, valCap, maxBlockW * 0.48, 0, 0);
  const tLine = layoutLine(titleItems, cellMap, titleCap, maxBlockW * 0.52, 0, 0);
  const sLine = layoutLine(subItems, cellMap, subCap, maxBlockW * 0.52, 0, 0);

  const gap = isMobile ? 0.18 : 0.28;
  const rightW = Math.max(tLine.totalW, sLine.totalW);
  const fullW = vLine.totalW + gap + rightW;
  const scaleFit = fullW > maxBlockW ? maxBlockW / fullW : 1;

  const startX = centerX - (fullW * scaleFit) * 0.5;
  const valCenterX = startX + (vLine.totalW * scaleFit) * 0.5;
  const metaLeftX = startX + (vLine.totalW + gap) * scaleFit;

  const out = [];
  vLine.placed.forEach((g) => {
    const tx = valCenterX + g.tx * scaleFit;
    out.push({
      ...g,
      tx,
      ty: centerY,
      tz: Math.min(0.55, tx * tx * 0.018),
      quadW: g.quadW * scaleFit,
      quadH: g.quadH * scaleFit,
    });
  });

  tLine.placed.forEach((g) => {
    const tx = metaLeftX + (g.tx + tLine.totalW * 0.5) * scaleFit;
    out.push({
      ...g,
      tx,
      ty: centerY + (isMobile ? 0.13 : 0.18),
      tz: Math.min(0.55, tx * tx * 0.018),
      quadW: g.quadW * scaleFit,
      quadH: g.quadH * scaleFit,
    });
  });

  sLine.placed.forEach((g) => {
    const tx = metaLeftX + (g.tx + sLine.totalW * 0.5) * scaleFit;
    out.push({
      ...g,
      tx,
      ty: centerY - (isMobile ? 0.14 : 0.19),
      tz: Math.min(0.55, tx * tx * 0.018),
      quadW: g.quadW * scaleFit,
      quadH: g.quadH * scaleFit,
    });
  });

  return out;
}

/**
 * Builds the Retina 2D canvas glyph atlas + 3D Cinerama frustum coordinates
 * for the Rust `ManifestoSim` engine.
 */
export async function buildManifestoStageData(mf, width, height) {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback metrics if font promise rejects
    }
  }

  const aspect = Math.max(0.42, (width || 1440) / Math.max(1, height || 800));
  const isMobile = (width || 1440) < 768;
  const visH = 2 * MF_CAM_Z * Math.tan((MF_CAM_FOV * Math.PI) / 360);
  const visW = visH * aspect;
  const maxW = visW * (isMobile ? 0.85 : 0.78);

  const r1Solid = expandRuns([{ text: mf.row1Solid, style: "solid", group: 0 }]);
  const r1Op = expandRuns([{ text: ` ${mf.row1Op || "×"} `, style: "opGold", group: 0, spaceMul: 0.28 }]);
  const r1Out = expandRuns([{ text: mf.row1Outline, style: "outline", group: 0 }]);
  const r2Tag = expandRuns([{ text: `${mf.row2Tag || "+"} `, style: "opCyan", group: 1, spaceMul: 0.3 }]);
  const r2Solid = expandRuns([{ text: mf.row2Solid, style: "solid", group: 1 }]);

  const kpiProbe = expandRuns([
    { text: mf.kpiGoldVal, style: "gold", group: 2 },
    { text: mf.kpiCyanVal, style: "cyan", group: 3 },
    { text: `${mf.kpiGoldTitle} ${mf.kpiCyanTitle}`, style: "metaTitle", group: 4 },
    { text: `${mf.kpiGoldSub} ${mf.kpiCyanSub}`, style: "metaSub", group: 4 },
  ]);

  const { texture, cellMap } = buildAtlasCells([
    ...r1Solid,
    ...r1Op,
    ...r1Out,
    ...r2Tag,
    ...r2Solid,
    ...kpiProbe,
  ]);

  const allGlyphs = [];
  let laserBar = null;

  if (isMobile) {
    const l1a = layoutLine(r1Solid, cellMap, 0.48, maxW, 2.02, 0.025);
    const l1b = layoutLine([...r1Op.filter((x) => x.ch !== " "), { ch: " ", style: "solid", group: 0, spaceMul: 0.26, track: 0 }, ...r1Out], cellMap, 0.52, maxW, 1.32, 0.025);
    const l2 = layoutLine([...r2Tag, ...r2Solid], cellMap, 0.46, maxW, 0.56, 0.025);
    allGlyphs.push(...l1a.placed, ...l1b.placed, ...l2.placed);

    laserBar = { x: 0, y: 0.56 - l2.capH * 0.46, z: 0.08, w: l2.totalW * 0.92, h: 0.038 };

    const k1 = layoutKpiBlock(mf.kpiGoldVal, "gold", 2, mf.kpiGoldTitle, mf.kpiGoldSub, cellMap, 0, -0.52, maxW * 0.96, true);
    const k2 = layoutKpiBlock(mf.kpiCyanVal, "cyan", 3, mf.kpiCyanTitle, mf.kpiCyanSub, cellMap, 0, -1.56, maxW * 0.96, true);
    allGlyphs.push(...k1, ...k2);
  } else {
    const l1 = layoutLine([...r1Solid, ...r1Op, ...r1Out], cellMap, 0.96, maxW, 1.48, 0.018);
    const l2 = layoutLine([...r2Tag, ...r2Solid], cellMap, 0.96, maxW * 0.92, 0.28, 0.018);
    allGlyphs.push(...l1.placed, ...l2.placed);

    laserBar = { x: 0.16, y: 0.28 - l2.capH * 0.48, z: 0.08, w: l2.totalW * 0.90, h: 0.048 };

    const kpiSpan = Math.min(maxW * 0.45, 5.4);
    const kpiOffset = Math.min(maxW * 0.25, 3.15);
    const k1 = layoutKpiBlock(mf.kpiGoldVal, "gold", 2, mf.kpiGoldTitle, mf.kpiGoldSub, cellMap, -kpiOffset, -1.32, kpiSpan, false);
    const k2 = layoutKpiBlock(mf.kpiCyanVal, "cyan", 3, mf.kpiCyanTitle, mf.kpiCyanSub, cellMap, kpiOffset, -1.32, kpiSpan, false);
    allGlyphs.push(...k1, ...k2);
  }

  // Parallel inner-to-outer stagger for >90% (g2) and <2.0s (g3) so both finish before KPI labels start
  const g2 = allGlyphs.filter((g) => g.group === 2).sort((a, b) => Math.abs(a.tx) - Math.abs(b.tx));
  const g3 = allGlyphs.filter((g) => g.group === 3).sort((a, b) => Math.abs(a.tx) - Math.abs(b.tx));
  g2.forEach((g, idx) => {
    g.heroX = g.tx;
    g.delay = 0.84 + idx * 0.052;
  });
  g3.forEach((g, idx) => {
    g.heroX = g.tx;
    g.delay = 0.84 + idx * 0.048;
  });

  const xRate = isMobile ? 0.065 : 0.042;
  for (let i = 0; i < allGlyphs.length; i++) {
    const g = allGlyphs[i];
    if (g.group === 2 || g.group === 3) continue;
    g.heroX = g.tx;
    const ax = Math.abs(g.tx);
    if (g.group === 0) {
      g.delay = 0.04 + ax * xRate;
    } else if (g.group === 1) {
      g.delay = 0.44 + ax * xRate;
    } else if (g.group === 4) {
      g.delay = 1.42 + ax * 0.032;
    } else {
      g.delay = 1.58 + ax * 0.028;
    }
  }

  const restBuffer = new Float32Array(allGlyphs.length * 6);
  for (let i = 0; i < allGlyphs.length; i++) {
    const g = allGlyphs[i];
    const b = i * 6;
    restBuffer[b] = g.tx;
    restBuffer[b + 1] = g.ty;
    restBuffer[b + 2] = g.tz;
    restBuffer[b + 3] = g.delay;
    restBuffer[b + 4] = g.group;
    restBuffer[b + 5] = g.heroX;
  }

  return { texture, glyphs: allGlyphs, restBuffer, laserBar };
}
