#!/usr/bin/env node
// Regenerates the README screenshots from the built plugin pages: the built page.html and
// settings.html in dist/plugin/ are loaded in front of scripts/shots-mock.js (a stand-in for `nt`,
// the theme variables and NextTodo's row/switch/segmented controls) and shot with Edge at 2x, so
// colours and layouts are the real ones. Run `npm run build` first; shots land in docs/, and the
// five listed in plugin.json's `screenshots` land in screens/.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const work = join(root, "dist", "shots");
// A throwaway profile inside dist/: a running Edge keeps the default one locked and headless
// exits with status 21 before drawing anything.
const profile = join(work, "edge-profile");
const page = join(root, "dist", "plugin", "page.html");
if (!existsSync(page)) {
  console.error("dist/plugin/page.html is missing — run `npm run build` first.");
  process.exit(1);
}

const edge = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => existsSync(p));
if (!edge) {
  console.error("Microsoft Edge was not found; edit scripts/shots.mjs with its path.");
  process.exit(1);
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
mkdirSync(join(root, "docs"), { recursive: true });
mkdirSync(join(root, "screens"), { recursive: true });

const mock = readFileSync(join(root, "scripts", "shots-mock.js"), "utf-8");
for (const name of ["page.html", "settings.html"]) {
  const html = readFileSync(join(root, "dist", "plugin", name), "utf-8");
  const out = html.replace("<script type=\"module\">", "<script>" + mock + "</script><script type=\"module\">");
  if (out === html) {
    console.error("Could not find the module script in " + name + " to inject the mock in front of.");
    process.exit(1);
  }
  writeFileSync(join(work, name), out, "utf-8");
}

/** Each shot: the query that sets the mock up, the CSS width of the window, the output file;
 * optional `dir` defaults to docs/, `h` crops to that CSS height (instead of the page height),
 * `pad` replaces the extra viewport height around it (0 for a fixed overlay like the dialog), and
 * `oldHeadless` uses `--headless=old`, whose viewport is exactly the window size (new headless
 * draws browser chrome inside it, which a fixed overlay would leave uncovered). */
const SHOTS = [
  { file: "home-wide.png", q: "w=1000&mode=year", w: 1000 },
  { file: "home-dark.png", q: "w=1000&mode=year&dark=1", w: 1000 },
  { file: "home-glass.png", q: "w=1000&mode=year&glass=1", w: 1000 },
  { file: "home-large.png", q: "w=1280&mode=year", w: 1280 },
  { file: "home-phone.png", q: "w=362&mode=year", w: 362 },
  { file: "home-phone-dark.png", q: "w=362&mode=year&dark=1", w: 362 },
  { file: "heat-wide.png", q: "w=1000&mode=year&tab=heat", w: 1000 },
  { file: "heat-phone.png", q: "w=362&mode=rolling&tab=heat", w: 362 },
  { file: "heat-months.png", q: "w=1000&mode=year&tab=heat&style=months", w: 1000 },
  { file: "heat-phone-months.png", q: "w=362&mode=rolling&tab=heat&style=months", w: 362 },
  { file: "heat-ocean.png", q: "w=1000&mode=year&tab=heat&palette=ocean", w: 1000 },
  { file: "settings.png", q: "page=settings&w=430", w: 430 },
  { file: "settings-heat.png", q: "page=settings&w=430&stab=heat", w: 430 },
  // The screenshots NextTodo shows at the top of the plugin's introduction (plugin.json `screenshots`).
  { file: "cards.png", q: "w=1000&mode=year", w: 1000, h: 999, dir: "screens" },
  { file: "heatmap.png", q: "w=1000&mode=year&tab=heat", w: 1000, dir: "screens" },
  { file: "months.png", q: "w=1000&mode=year&tab=heat&style=months", w: 1000, dir: "screens" },
  { file: "card-dialog.png", q: "w=1000&mode=year&tab=heat&canShare=1&openCard=1", w: 1000, h: 820, pad: 0, oldHeadless: true, dir: "screens" },
  { file: "dark.png", q: "w=1000&mode=year&tab=heat&palette=ocean&dark=1", w: 1000, dir: "screens" },
];

const only = process.argv[2];
const shots = only ? SHOTS.filter((s) => s.file.includes(only)) : SHOTS;

function run(args) {
  return execFileSync(edge, ["--user-data-dir=" + profile, ...args], {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 60000,
  });
}

/** Crops an 8-bit RGB PNG (what Edge writes) to `keep` device rows, in place. */
function cropPng(path, keep) {
  const buf = readFileSync(path);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (buf[24] !== 8 || buf[25] !== 2) throw new Error("unexpected PNG format in " + path);
  const bpp = 3;
  const parts = [];
  let pos = 8;
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    if (type === "IDAT") parts.push(buf.subarray(pos + 8, pos + 8 + len));
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * bpp;
  const rows = [];
  let prev = Buffer.alloc(stride);
  let p = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[p++];
    const line = Buffer.from(raw.subarray(p, p + stride));
    p += stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      if (filter === 1) line[i] = (line[i] + a) & 255;
      else if (filter === 2) line[i] = (line[i] + b) & 255;
      else if (filter === 3) line[i] = (line[i] + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        line[i] = (line[i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
    }
    rows.push(line);
    prev = line;
  }
  const cut = Math.min(rows.length, Math.max(1, keep));
  const outRaw = Buffer.alloc(cut * (stride + 1));
  for (let y = 0; y < cut; y++) {
    outRaw[y * (stride + 1)] = 0;
    rows[y].copy(outRaw, y * (stride + 1) + 1);
  }
  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "ascii");
    let crc = 0xffffffff;
    for (const byte of Buffer.concat([head.subarray(4), data])) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 0);
    return Buffer.concat([head, data, tail]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(cut, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  writeFileSync(path, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(outRaw)),
    chunk("IEND", Buffer.alloc(0)),
  ]));
}

/** Extra CSS height around each shot: a viewport the exact height of the content can drop the
 * last rows in the raster. The surplus is cropped away afterwards. */
const SHOOT_PAD = 220;

function pageOf(q) {
  return q.includes("page=settings") ? "settings.html" : "page.html";
}

function measure(w, q) {
  const url = "file://" + join(work, pageOf(q)).replace(/\\/g, "/") + "?" + q;
  const out = run(["--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=5000",
    "--window-size=" + w + ",700", "--dump-dom", url]);
  const m = out.match(/<title>H(\d+)<\/title>/);
  return m ? Number(m[1]) : 200;
}

for (const shot of shots) {
  const h = shot.h ?? measure(shot.w, shot.q);
  const dir = shot.dir ?? "docs";
  const dest = join(root, dir, shot.file);
  const url = "file://" + join(work, pageOf(shot.q)).replace(/\\/g, "/") + "?" + shot.q;
  run([
    shot.oldHeadless ? "--headless=old" : "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--virtual-time-budget=5000",
    "--force-device-scale-factor=2",
    "--window-size=" + shot.w + "," + (h + (shot.pad ?? SHOOT_PAD)),
    "--screenshot=" + dest,
    url,
  ]);
  cropPng(dest, h * 2);
  console.log(dir + "/" + shot.file + "  " + shot.w + "x" + h + " css");
}

console.log("done.");
