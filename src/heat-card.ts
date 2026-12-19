// The shareable yearly heat card: a poster of the year's completions drawn straight onto a
// canvas (so what the preview shows is exactly what gets saved), following the layout, palette
// and range currently chosen for the heatmap. Light themes get a warm paper poster with the
// light colour ramp; dark themes get an ink poster with the bright ramp. The card opens in a
// dialog with "Save image" (through NextTodo's file saver) and, on touch devices with a system
// share sheet, "Share"; computers keep to Save only, where browser sharing of image files is
// unreliable.

import { count, h } from "./dom";
import type { HeatCell, HeatData, HeatMonth, HeatPalette, HeatStyle, Mode } from "./heat";
import { heatText, type HeatText } from "./heat-text";
import { paletteSteps } from "./palettes";
import type { Lang } from "./strings";

export interface HeatCardInput {
  data: HeatData;
  mode: Mode;
  style: HeatStyle;
  palette: HeatPalette;
  today: string;
  /** The range label the card shows, e.g. "2026 年" or "近 12 个月". */
  range: string;
  lang: Lang;
  dark: boolean;
}

interface Surface {
  bgA: string;
  bgB: string;
  panel: string;
  text: string;
  variant: string;
  shadow: string;
  panelEdge: string;
  /** Alphas of the quiet empty square and the hairline around a future day, over the panel. */
  zeroA: number;
  futureA: number;
  glowA: number;
  glowB: number;
}

const LIGHT: Surface = {
  bgA: "#f7faf6",
  bgB: "#eaf2ec",
  panel: "#ffffff",
  text: "#16201b",
  variant: "#5d6b63",
  shadow: "rgba(22, 32, 27, 0.12)",
  panelEdge: "rgba(22, 32, 27, 0.08)",
  zeroA: 0.06,
  futureA: 0.17,
  glowA: 0.18,
  glowB: 0.14,
};

const DARK: Surface = {
  bgA: "#0c1310",
  bgB: "#121c17",
  panel: "#18211c",
  text: "#e9f0ea",
  variant: "#9daba2",
  shadow: "rgba(0, 0, 0, 0.5)",
  panelEdge: "rgba(233, 240, 234, 0.09)",
  zeroA: 0.08,
  futureA: 0.2,
  glowA: 0.2,
  glowB: 0.14,
};

const W = 1080;
const PAD = 64;
const INNER = W - PAD * 2; // 952
const PANEL_Y = 382;
const PANEL_PAD = 32;

interface Geometry {
  panelH: number;
}

function geometry(style: HeatStyle): Geometry {
  const innerW = INNER - PANEL_PAD * 2; // 888
  if (style === "months") {
    const cols = 4;
    const rows = 3;
    const colGap = 26;
    const rowGap = 26;
    const cellGap = 5;
    const titleH = 24;
    const titleGap = 12;
    const colW = (innerW - (cols - 1) * colGap) / cols;
    const cell = (colW - 6 * cellGap) / 7;
    const blockH = titleH + titleGap + 6 * cell + 5 * cellGap;
    const boardH = rows * blockH + (rows - 1) * rowGap;
    return { panelH: PANEL_PAD * 2 + boardH };
  }
  const labelW = 66;
  const colGap = 10;
  const cellGap = 4.5;
  const headH = 18;
  const headGap = 11;
  const cell = (innerW - labelW - colGap - 30 * cellGap) / 31;
  const boardH = headH + headGap + 12 * cell + 11 * cellGap;
  return { panelH: PANEL_PAD * 2 + boardH };
}

function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace("#", "");
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}

function alpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function rrPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fillRR(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
): void {
  rrPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRR(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  stroke: string,
  lineWidth: number,
): void {
  rrPath(ctx, x + lineWidth / 2, y + lineWidth / 2, w - lineWidth, h - lineWidth, r - lineWidth / 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function glow(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, color: string): void {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, alpha("#000000", 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
}

/** A month's label on the board; a rolling range names the year where it starts and at January. */
function monthLabel(m: HeatMonth, index: number, mode: Mode, t: HeatText): string {
  if (mode === "rolling" && (index === 0 || m.month === 0)) return t.monthWithYear(m.year, m.month);
  return t.months[m.month];
}

const BRAND_ALPHA = [
  [0.3, 0.5, 0.75],
  [0.5, 0.75, 1],
  [0.75, 1, 0.6],
];

function fontOf(size: number, weight: number, family: string): string {
  return `${weight} ${size}px ${family}`;
}

/** Draws the whole poster and returns its canvas (2x for a crisp export). */
export function drawHeatCard(o: HeatCardInput, family: string): HTMLCanvasElement {
  const t = heatText(o.lang);
  const s = o.dark ? DARK : LIGHT;
  const steps = paletteSteps(o.palette, o.dark);
  const geo = geometry(o.style);
  const panelX = PAD;
  const panelY = PANEL_Y;
  const panelW = INNER;
  const panelH = geo.panelH;
  const panelBottom = panelY + panelH;
  const footerY = panelBottom + 46;
  const H = Math.ceil(footerY + 12 + 58);
  const SCALE = 2;

  const canvas = document.createElement("canvas");
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "alphabetic";

  // ---------- Ground: a quiet paper gradient with two palette glows ----------
  const ground = ctx.createLinearGradient(0, 0, W, H);
  ground.addColorStop(0, s.bgA);
  ground.addColorStop(1, s.bgB);
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, W, H);
  glow(ctx, W - 70, 20, 560, alpha(steps[2], s.glowA));
  glow(ctx, 60, H - 40, 520, alpha(steps[1], s.glowB));

  // ---------- Header: the 3 x 3 mark, the name and the range ----------
  const markX = PAD;
  const markY = 64;
  const markUnit = 10;
  const markGap = 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      fillRR(
        ctx,
        markX + c * (markUnit + markGap),
        markY + r * (markUnit + markGap),
        markUnit,
        markUnit,
        3.2,
        alpha(steps[3], BRAND_ALPHA[r][c]),
      );
    }
  }
  const headMid = markY + 18;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = fontOf(25, 700, family);
  ctx.fillStyle = s.text;
  let hx = markX + 36 + 14;
  ctx.fillText(t.brand, hx, headMid + 1);
  hx += ctx.measureText(t.brand).width + 14;
  ctx.fillStyle = alpha(s.text, 0.24);
  ctx.fillRect(hx, headMid - 11, 1.5, 22);
  hx += 14;
  ctx.font = fontOf(20, 600, family);
  ctx.fillStyle = s.variant;
  ctx.fillText(t.posterKicker, hx, headMid + 1);

  ctx.font = fontOf(21, 700, family);
  const rangeW = ctx.measureText(o.range).width;
  const pillW = Math.max(98, rangeW + 40);
  const pillH = 46;
  const pillX = W - PAD - pillW;
  const pillY = headMid - pillH / 2;
  fillRR(ctx, pillX, pillY, pillW, pillH, 23, alpha(steps[3], o.dark ? 0.16 : 0.12));
  strokeRR(ctx, pillX, pillY, pillW, pillH, 23, alpha(steps[3], o.dark ? 0.36 : 0.28), 1.2);
  ctx.textAlign = "center";
  ctx.fillStyle = steps[3];
  ctx.fillText(o.range, pillX + pillW / 2, headMid + 1);

  // ---------- Hero: the year's total, the tagline, three figures ----------
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = fontOf(19, 700, family);
  ctx.fillStyle = s.variant;
  ctx.fillText(t.posterEyebrow, PAD, 150);

  const totalStr = count(o.data.total);
  let numSize = 132;
  ctx.font = fontOf(numSize, 800, family);
  while (ctx.measureText(totalStr).width > 372 && numSize > 76) {
    numSize -= 8;
    ctx.font = fontOf(numSize, 800, family);
  }
  const numW = ctx.measureText(totalStr).width;
  ctx.fillStyle = s.text;
  ctx.fillText(totalStr, PAD, 302);
  ctx.font = fontOf(30, 700, family);
  ctx.fillStyle = alpha(s.text, 0.62);
  ctx.fillText(t.statTotal, PAD + numW + 16, 297);

  ctx.font = fontOf(24, 600, family);
  ctx.fillStyle = s.variant;
  ctx.fillText(t.tagline, PAD, 348);

  const stats = [
    { value: count(o.data.activeDays), unit: t.posterDay, label: t.posterActive },
    { value: `${Math.round(o.data.rate * 100)}%`, unit: "", label: t.posterRate },
    { value: count(o.data.bestStreak), unit: t.posterDay, label: t.posterStreak },
  ];
  const statW = 146;
  const statGap = 14;
  const statsX = W - PAD - (stats.length * statW + (stats.length - 1) * statGap);
  stats.forEach((st, i) => {
    const sx = statsX + i * (statW + statGap);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = fontOf(46, 800, family);
    ctx.fillStyle = steps[3];
    ctx.fillText(st.value, sx, 274);
    if (st.unit) {
      const vw = ctx.measureText(st.value).width;
      ctx.font = fontOf(20, 700, family);
      ctx.fillStyle = alpha(s.text, 0.62);
      ctx.fillText(st.unit, sx + vw + 6, 272);
    }
    ctx.font = fontOf(19, 600, family);
    ctx.fillStyle = s.variant;
    ctx.fillText(st.label, sx, 308);
  });

  // ---------- The board, on a raised panel ----------
  ctx.save();
  ctx.shadowColor = s.shadow;
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  fillRR(ctx, panelX, panelY, panelW, panelH, 30, s.panel);
  ctx.restore();
  strokeRR(ctx, panelX, panelY, panelW, panelH, 30, s.panelEdge, 1.2);

  const innerX = panelX + PANEL_PAD;
  const innerW = panelW - PANEL_PAD * 2;
  const topY = panelY + PANEL_PAD;
  const rings: Array<{ x: number; y: number; w: number; h: number; r: number }> = [];

  const paintCell = (x: number, y: number, w: number, h: number, r: number, cell: HeatCell): void => {
    if (cell.out) return;
    if (cell.future) {
      strokeRR(ctx, x, y, w, h, r, alpha(s.text, s.futureA), 1.4);
      return;
    }
    const fill = cell.level <= 0 ? alpha(s.text, s.zeroA) : steps[Math.min(4, cell.level) - 1];
    fillRR(ctx, x, y, w, h, r, fill);
    if (cell.today) rings.push({ x, y, w, h, r });
  };

  if (o.style === "months") {
    const cols = 4;
    const colGap = 26;
    const rowGap = 26;
    const cellGap = 5;
    const titleH = 24;
    const titleGap = 12;
    const colW = (innerW - (cols - 1) * colGap) / cols;
    const cell = (colW - 6 * cellGap) / 7;
    const blockH = titleH + titleGap + 6 * cell + 5 * cellGap;

    o.data.months.forEach((m, i) => {
      const bx = innerX + (i % cols) * (colW + colGap);
      const by = topY + Math.floor(i / cols) * (blockH + rowGap);
      const title = monthLabel(m, i, o.mode, t);
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = fontOf(19, 700, family);
      ctx.fillStyle = alpha(s.text, 0.84);
      ctx.fillText(title, bx, by + 12);
      const gy = by + titleH + titleGap;
      for (let week = 0; week < 6; week++) {
        for (let d = 0; d < 7; d++) {
          const cellData = m.weeks[week]?.[d];
          if (!cellData) continue;
          paintCell(bx + d * (cell + cellGap), gy + week * (cell + cellGap), cell, cell, 6.2, cellData);
        }
      }
    });
  } else {
    const labelW = 66;
    const colGap = 10;
    const cellGap = 4.5;
    const headH = 18;
    const headGap = 11;
    const cell = (innerW - labelW - colGap - 30 * cellGap) / 31;
    const gridX = innerX + labelW + colGap;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = fontOf(15, 600, family);
    ctx.fillStyle = alpha(s.text, 0.5);
    for (let d = 1; d <= 31; d++) {
      ctx.fillText(String(d), gridX + (d - 1) * (cell + cellGap) + cell / 2, topY + headH / 2 + 1);
    }

    const rowTop = topY + headH + headGap;
    o.data.months.forEach((m, r) => {
      const y = rowTop + r * (cell + cellGap);
      const label = monthLabel(m, r, o.mode, t);
      const long = label.length > 3;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = fontOf(long ? 14.5 : 16.5, 600, family);
      ctx.fillStyle = s.variant;
      ctx.fillText(label, innerX, y + cell / 2 + 1);
      for (let d = 0; d < 31; d++) {
        const cellData = m.days[d];
        if (!cellData) continue;
        paintCell(gridX + d * (cell + cellGap), y, cell, cell, 6.2, cellData);
      }
    });
  }

  for (const mark of rings) {
    const off = 3.1;
    strokeRR(
      ctx,
      mark.x - off,
      mark.y - off,
      mark.w + off * 2,
      mark.h + off * 2,
      mark.r + off,
      alpha(s.text, 0.92),
      2.2,
    );
  }

  // ---------- Footer: legend on the left, the date on the right ----------
  ctx.textBaseline = "middle";
  ctx.font = fontOf(19, 600, family);
  ctx.fillStyle = s.variant;
  ctx.textAlign = "left";
  let lx = PAD;
  ctx.fillText(t.less, lx, footerY + 1);
  lx += ctx.measureText(t.less).width + 10;
  const sq = 20;
  const sqGap = 6;
  for (let i = 0; i <= 4; i++) {
    const fill = i === 0 ? alpha(s.text, o.dark ? 0.14 : 0.09) : steps[i - 1];
    fillRR(ctx, lx + i * (sq + sqGap), footerY - sq / 2, sq, sq, 6, fill);
  }
  lx += 5 * sq + 4 * sqGap + 10;
  ctx.fillStyle = s.variant;
  ctx.fillText(t.more, lx, footerY + 1);

  ctx.textAlign = "right";
  ctx.fillStyle = s.variant;
  ctx.fillText(t.posterAsOf(o.today), W - PAD, footerY + 1);

  return canvas;
}

export function cardFileName(o: Pick<HeatCardInput, "mode" | "data" | "lang">): string {
  if (o.lang === "zh") {
    return o.mode === "year" ? `一览-年度热力-${o.data.months[0].year}.png` : "一览-年度热力-近12个月.png";
  }
  return o.mode === "year" ? `overview-heat-${o.data.months[0].year}.png` : "overview-heat-last-12-months.png";
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(",");
  const type = /data:([^;]+)/.exec(head)?.[1] ?? "image/png";
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}

function pageFont(): string {
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;font-family:var(--nt-font, system-ui);";
  document.body.append(probe);
  const family = getComputedStyle(probe).fontFamily;
  probe.remove();
  return family || "system-ui, sans-serif";
}

function icon(kind: "close" | "save" | "share"): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const add = (tag: string, attrs: Record<string, string>): void => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  };
  if (kind === "close") {
    add("path", { d: "M6 6l12 12M18 6 6 18" });
  } else if (kind === "save") {
    add("path", { d: "M12 4v11" });
    add("path", { d: "m7.5 10.5 4.5 4.5 4.5-4.5" });
    add("path", { d: "M5 19h14" });
  } else {
    add("circle", { cx: "18", cy: "5", r: "2.4" });
    add("circle", { cx: "6", cy: "12", r: "2.4" });
    add("circle", { cx: "18", cy: "19", r: "2.4" });
    add("path", { d: "m8.1 10.9 7.8-4.6M8.1 13.1l7.8 4.6" });
  }
  return svg;
}

/** Whether to offer the system share button: a touch device that reports sharing. Computers
 * sometimes expose navigator.share yet do nothing with (or refuse) image files, so the dialog
 * there offers Save only. */
function canShareCard(): boolean {
  if (!nt.context.can?.share || typeof nt.device?.share !== "function") return false;
  return typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
}

let opening = false;

/** Opens the share-card dialog for the heatmap as it is currently set. */
export function showHeatCard(o: HeatCardInput): void {
  if (opening || document.querySelector(".hcard")) return;
  opening = true;
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  const ready = fonts?.ready ?? Promise.resolve();
  void ready
    .catch(() => undefined)
    .then(() => {
      opening = false;
      openCard(o);
    })
    .catch((error: unknown) => {
      opening = false;
      console.error(error);
    });
}

function openCard(o: HeatCardInput): void {
  if (document.querySelector(".hcard")) return;
  const t = heatText(o.lang);
  const filename = cardFileName(o);
  let canvas: HTMLCanvasElement;
  try {
    canvas = drawHeatCard(o, pageFont());
  } catch (error) {
    console.error(error);
    void nt.ui?.toast?.(t.cardFailed)?.catch?.(() => undefined);
    return;
  }
  const blob = dataUrlToBlob(canvas.toDataURL("image/png"));
  const url = URL.createObjectURL(blob);
  const lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const root = h("div", "hcard");
  // The scrim, shadows and ink on the primary button are the dialog's only colours that cannot
  // come from a theme token; set them for the light or dark theme here.
  root.style.setProperty("--hc-scrim", o.dark ? "rgba(0, 0, 0, 0.64)" : "rgba(10, 18, 14, 0.5)");
  root.style.setProperty(
    "--hc-shadow",
    o.dark ? "0 26px 64px -20px rgba(0, 0, 0, 0.74)" : "0 26px 64px -20px rgba(22, 32, 27, 0.4)",
  );
  root.style.setProperty(
    "--hc-img-shadow",
    o.dark
      ? "0 14px 30px -16px rgba(0, 0, 0, 0.56), 0 0 0 1px rgba(255, 255, 255, 0.07)"
      : "0 14px 30px -16px rgba(22, 32, 27, 0.3), 0 0 0 1px rgba(22, 32, 27, 0.06)",
  );
  root.style.setProperty("--hc-on-primary", "#ffffff");
  const dialog = h("div", "hcard-dialog");
  dialog.tabIndex = -1;
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "hcard-title");

  const closeBtn = h("button", "hcard-close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", t.cardClose);
  closeBtn.append(icon("close"));
  closeBtn.addEventListener("click", () => close());

  const titleId = "hcard-title";
  const title = h("h2", "hcard-title", t.cardTitle);
  title.id = titleId;
  const head = h(
    "div",
    "hcard-head",
    h("div", "hcard-titles", title, h("p", "hcard-hint", t.cardHint)),
    closeBtn,
  );

  const img = document.createElement("img");
  img.className = "hcard-img";
  img.src = url;
  img.alt = t.cardPreview;
  img.draggable = false;
  const stage = h("div", "hcard-stage", img);

  const saveBtn = h("button", "hcard-btn is-primary");
  saveBtn.type = "button";
  saveBtn.append(icon("save"), document.createTextNode(t.cardSave));

  const actions = h("div", "hcard-actions", saveBtn);

  const toast = (text: string): void => {
    try {
      void nt.ui?.toast?.(text)?.catch?.(() => undefined);
    } catch (error) {
      console.error(error);
    }
  };

  saveBtn.addEventListener("click", () => {
    void (async () => {
      try {
        if (nt.files?.save) {
          await nt.files.save(blob, filename);
        } else {
          const link = document.createElement("a");
          const href = URL.createObjectURL(blob);
          link.href = href;
          link.download = filename;
          document.body.append(link);
          link.click();
          link.remove();
          window.setTimeout(() => URL.revokeObjectURL(href), 1000);
        }
        toast(t.cardSaved);
      } catch (error) {
        console.error(error);
        toast(t.cardFailed);
      }
    })();
  });

  if (canShareCard()) {
    const shareBtn = h("button", "hcard-btn");
    shareBtn.type = "button";
    shareBtn.append(icon("share"), document.createTextNode(t.cardShare));
    let sharing = false;
    shareBtn.addEventListener("click", () => {
      if (sharing) return;
      sharing = true;
      try {
        const file = new File([blob], filename, { type: "image/png" });
        // Only the image goes to the share sheet: some platforms refuse text and files together.
        void nt.device
          .share({ title: t.cardTitle, files: [file] })
          .catch((error: unknown) => {
            console.error(error);
            toast(t.cardShareFailed);
          })
          .finally(() => {
            sharing = false;
          });
      } catch (error) {
        sharing = false;
        console.error(error);
        toast(t.cardShareFailed);
      }
    });
    actions.append(shareBtn);
  }

  dialog.append(head, stage, actions);
  root.append(dialog);

  function close(): void {
    document.removeEventListener("keydown", onKey, true);
    root.remove();
    document.documentElement.classList.remove("hcard-open");
    URL.revokeObjectURL(url);
    lastFocus?.focus({ preventScroll: true });
  }

  function onKey(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>("button:not([disabled])"));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || active === dialog) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  root.addEventListener("click", (e) => {
    if (e.target === root) close();
  });
  document.addEventListener("keydown", onKey, true);
  document.documentElement.classList.add("hcard-open");
  document.body.append(root);
  dialog.focus({ preventScroll: true });
}
