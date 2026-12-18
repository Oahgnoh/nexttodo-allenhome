// Settings page: what the plugin's home page shows — the two original cards, the five extra
// cards, the overview strip's style and the heatmap's layout, colour and drawing style
// (standard / simple / detailed) — all kept in nt.storage. Changes take effect on the home page;
// there is no preview on this page.
import "./settings.css";
import { h } from "./dom";
import { applyPalette, MODES, paletteName, PALETTES, type Mode } from "./heat";
import {
  asHeatStyle,
  asMode,
  asStyle,
  DEFAULT_PREFS,
  HEAT_STYLES,
  readPrefs,
  STYLES,
  writePref,
  type HeatStyle,
  type Prefs,
  type Style,
} from "./prefs";
import { settingsText, type SettingsText } from "./settings-text";

const cardsHeading = document.querySelector<HTMLElement>("#cards-heading")!;
const cards = document.querySelector<HTMLElement>("#cards")!;
const cardsHint = document.querySelector<HTMLElement>("#cards-hint")!;
const extraHeading = document.querySelector<HTMLElement>("#extra-heading")!;
const extra = document.querySelector<HTMLElement>("#extra")!;
const overviewHeading = document.querySelector<HTMLElement>("#overview-heading")!;
const styleRow = document.querySelector<HTMLElement>("#style-row")!;
const overviewSimpleRow = document.querySelector<HTMLElement>("#overview-simple-row")!;
const styleHint = document.querySelector<HTMLElement>("#style-hint")!;
const heatHeading = document.querySelector<HTMLElement>("#heat-heading")!;
const modeRow = document.querySelector<HTMLElement>("#mode-row")!;
const paletteRow = document.querySelector<HTMLElement>("#palette-row")!;
const heatStyleRow = document.querySelector<HTMLElement>("#heat-style-row")!;
const modeHint = document.querySelector<HTMLElement>("#mode-hint")!;
const paletteHint = document.querySelector<HTMLElement>("#palette-hint")!;
const heatStyleHint = document.querySelector<HTMLElement>("#heat-style-hint")!;
const overviewSection = document.querySelector<HTMLElement>("#overview-section")!;
const heatSection = document.querySelector<HTMLElement>("#heat-section")!;

let prefs: Prefs = { ...DEFAULT_PREFS };
let styleSeg: (HTMLElement & { value: string }) | null = null;
let modeSeg: (HTMLElement & { value: string }) | null = null;
let heatStyleSeg: (HTMLElement & { value: string }) | null = null;
let overviewSwitch: (HTMLElement & { checked: boolean }) | null = null;
let heatSwitch: (HTMLElement & { checked: boolean }) | null = null;
let careSwitch: (HTMLElement & { checked: boolean }) | null = null;
let next7Switch: (HTMLElement & { checked: boolean }) | null = null;
let weekSwitch: (HTMLElement & { checked: boolean }) | null = null;
let projectsSwitch: (HTMLElement & { checked: boolean }) | null = null;
let monthSwitch: (HTMLElement & { checked: boolean }) | null = null;
let overviewSimpleSwitch: (HTMLElement & { checked: boolean }) | null = null;
let paletteSub: HTMLElement | null = null;
let swatches: HTMLElement | null = null;

function drawHints(t: SettingsText = settingsText(nt.context.language)) {
  styleHint.textContent = t.styleHints[prefs.style];
  modeHint.textContent = t.modeHints[prefs.mode];
  paletteHint.textContent = t.paletteHints[prefs.palette];
  heatStyleHint.textContent = t.heatStyleHints[prefs.heatStyle];
  if (paletteSub) paletteSub.textContent = paletteName(prefs.palette, nt.context.language);
}

function syncSwatches() {
  if (!swatches) return;
  for (const btn of swatches.querySelectorAll<HTMLButtonElement>(".swatch")) {
    const on = btn.dataset.pal === prefs.palette;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
  }
}

/** A card that is switched off takes its settings with it: only what is on the home page matters. */
function syncSections() {
  overviewSection.hidden = !prefs.showOverview;
  heatSection.hidden = !prefs.showHeatmap;
}

function syncControls() {
  if (styleSeg && styleSeg.value !== prefs.style) styleSeg.value = prefs.style;
  if (modeSeg && modeSeg.value !== prefs.mode) modeSeg.value = prefs.mode;
  if (heatStyleSeg && heatStyleSeg.value !== prefs.heatStyle) heatStyleSeg.value = prefs.heatStyle;
  if (overviewSwitch) overviewSwitch.checked = prefs.showOverview;
  if (heatSwitch) heatSwitch.checked = prefs.showHeatmap;
  if (careSwitch) careSwitch.checked = prefs.showCare;
  if (next7Switch) next7Switch.checked = prefs.showNext7;
  if (weekSwitch) weekSwitch.checked = prefs.showWeek;
  if (projectsSwitch) projectsSwitch.checked = prefs.showProjects;
  if (monthSwitch) monthSwitch.checked = prefs.showMonth;
  if (overviewSimpleSwitch) overviewSimpleSwitch.checked = prefs.overviewSimple;
  syncSwatches();
  drawHints();
  syncSections();
}

/** Keeps the choice; a write that fails (offline, too many writes) leaves the page as it is.
 * Writes go one after another, so a quick second click can't be overtaken by the first write.
 * `edits` and `pending` let a load that started earlier keep the newer local choice. */
let saving: Promise<void> = Promise.resolve();
let edits = 0;
let pending = 0;
function save<K extends keyof Prefs>(key: K, value: Prefs[K]) {
  edits++;
  pending++;
  saving = saving
    .then(() => writePref(key, value))
    .catch(console.error)
    .finally(() => {
      pending--;
    });
}

function subSpan(text: string): HTMLElement {
  const sub = document.createElement("span");
  sub.slot = "sub";
  sub.textContent = text;
  return sub;
}

function switchRow(
  name: string,
  sub: string,
  on: boolean,
  onToggle: (on: boolean) => void,
): { row: HTMLElement; toggle: HTMLElement & { checked: boolean } } {
  const row = document.createElement("nt-row");
  row.append(document.createTextNode(name), subSpan(sub));
  const toggle = document.createElement("nt-switch") as HTMLElement & { checked: boolean };
  toggle.setAttribute("slot", "end");
  toggle.setAttribute("aria-label", name);
  toggle.checked = on;
  toggle.addEventListener("change", () => onToggle(toggle.checked));
  row.append(toggle);
  return { row, toggle };
}

function segmented(
  label: string,
  values: readonly string[],
  names: Record<string, string>,
  current: string,
  onChange: (value: string) => void,
): HTMLElement & { value: string } {
  const control = document.createElement("nt-segmented") as HTMLElement & { value: string };
  control.setAttribute("slot", "end");
  control.setAttribute("aria-label", label);
  for (const id of values) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = names[id];
    control.append(option);
  }
  control.value = current;
  control.addEventListener("change", () => onChange(control.value));
  return control;
}

/** The language and theme the controls were built for; a context event that changes neither
 * (a layout change, say) leaves them and their focus alone. */
let controlsKey = "";

/** Every heading, row and caption, in the UI language. Built again when the language or theme changes. */
function drawControls() {
  const lang = nt.context.language;
  const dark = nt.context.theme?.dark === true;
  controlsKey = `${lang}|${dark}`;
  const t: SettingsText = settingsText(lang);

  cardsHeading.textContent = t.cardsSection;
  cardsHint.textContent = t.cardsHint;
  extraHeading.textContent = t.extraSection;
  overviewHeading.textContent = t.overviewSection;
  heatHeading.textContent = t.heatSection;

  // The two cards, each with its own switch for the plugin home page. Switching one off also
  // folds its settings away.
  const overview = switchRow(t.cards.overview.name, t.cards.overview.sub, prefs.showOverview, (on) => {
    if (on === prefs.showOverview) return;
    prefs = { ...prefs, showOverview: on };
    syncSections();
    save("showOverview", on);
  });
  const heat = switchRow(t.cards.heat.name, t.cards.heat.sub, prefs.showHeatmap, (on) => {
    if (on === prefs.showHeatmap) return;
    prefs = { ...prefs, showHeatmap: on };
    syncSections();
    save("showHeatmap", on);
  });
  overviewSwitch = overview.toggle;
  heatSwitch = heat.toggle;
  cards.replaceChildren(overview.row, heat.row);

  // The five extra cards, each with its own switch for the plugin home page.
  const care = switchRow(t.extras.care.name, t.extras.care.sub, prefs.showCare, (on) => {
    if (on === prefs.showCare) return;
    prefs = { ...prefs, showCare: on };
    save("showCare", on);
  });
  const next7 = switchRow(t.extras.next7.name, t.extras.next7.sub, prefs.showNext7, (on) => {
    if (on === prefs.showNext7) return;
    prefs = { ...prefs, showNext7: on };
    save("showNext7", on);
  });
  const week = switchRow(t.extras.week.name, t.extras.week.sub, prefs.showWeek, (on) => {
    if (on === prefs.showWeek) return;
    prefs = { ...prefs, showWeek: on };
    save("showWeek", on);
  });
  const projects = switchRow(t.extras.projects.name, t.extras.projects.sub, prefs.showProjects, (on) => {
    if (on === prefs.showProjects) return;
    prefs = { ...prefs, showProjects: on };
    save("showProjects", on);
  });
  const month = switchRow(t.extras.month.name, t.extras.month.sub, prefs.showMonth, (on) => {
    if (on === prefs.showMonth) return;
    prefs = { ...prefs, showMonth: on };
    save("showMonth", on);
  });
  careSwitch = care.toggle;
  next7Switch = next7.toggle;
  weekSwitch = week.toggle;
  projectsSwitch = projects.toggle;
  monthSwitch = month.toggle;
  extra.replaceChildren(care.row, next7.row, week.row, projects.row, month.row);

  // Overview style.
  const styleControl = segmented(t.styleRow, STYLES, t.styleNames, prefs.style, (value) => {
    const next: Style = asStyle(value);
    if (next === prefs.style) return;
    prefs = { ...prefs, style: next };
    drawHints();
    save("style", next);
  });
  styleSeg = styleControl;
  styleRow.replaceChildren(document.createTextNode(t.styleRow), styleControl);

  // Overview simple mode.
  const overviewSimple = switchRow(t.overviewSimpleRow, t.overviewSimpleSub, prefs.overviewSimple, (on) => {
    if (on === prefs.overviewSimple) return;
    prefs = { ...prefs, overviewSimple: on };
    save("overviewSimple", on);
  });
  overviewSimpleSwitch = overviewSimple.toggle;
  overviewSimpleRow.replaceChildren(
    document.createTextNode(t.overviewSimpleRow),
    subSpan(t.overviewSimpleSub),
    overviewSimple.toggle,
  );

  // Heatmap layout.
  const modeControl = segmented(t.modeRow, MODES, t.modeNames, prefs.mode, (value) => {
    const next: Mode = asMode(value);
    if (next === prefs.mode) return;
    prefs = { ...prefs, mode: next };
    drawHints();
    save("mode", next);
  });
  modeSeg = modeControl;
  modeRow.replaceChildren(document.createTextNode(t.modeRow), subSpan(t.modeSub[prefs.mode]), modeControl);

  // Heatmap colour: one swatch per palette, the four steps of each as one strip.
  const paletteLabel = document.createTextNode(t.paletteRow);
  const paletteSubEl = subSpan(paletteName(prefs.palette, lang));
  paletteSub = paletteSubEl;
  const sw = h("div", "swatches");
  sw.setAttribute("slot", "end");
  sw.setAttribute("role", "group");
  sw.setAttribute("aria-label", t.paletteRow);
  for (const p of PALETTES) {
    const name = paletteName(p.id, lang);
    const btn = h("button", "swatch");
    btn.type = "button";
    btn.dataset.pal = p.id;
    applyPalette(btn, p.id, dark);
    btn.setAttribute("aria-label", name);
    btn.setAttribute("aria-pressed", String(p.id === prefs.palette));
    btn.title = name;
    if (p.id === prefs.palette) btn.classList.add("is-on");
    btn.addEventListener("click", () => {
      if (prefs.palette === p.id) return;
      prefs = { ...prefs, palette: p.id };
      syncSwatches();
      drawHints();
      save("palette", p.id);
    });
    sw.append(btn);
  }
  swatches = sw;
  paletteRow.replaceChildren(paletteLabel, paletteSubEl, sw);

  // Heatmap style: standard card, cells-only card, or the detailed card.
  const heatStyleControl = segmented(t.heatStyleRow, HEAT_STYLES, t.heatStyleNames, prefs.heatStyle, (value) => {
    const next: HeatStyle = asHeatStyle(value);
    if (next === prefs.heatStyle) return;
    prefs = { ...prefs, heatStyle: next };
    drawHints();
    save("heatStyle", next);
  });
  heatStyleSeg = heatStyleControl;
  heatStyleRow.replaceChildren(document.createTextNode(t.heatStyleRow), heatStyleControl);

  drawHints(t);
  syncSections();
}

/** The choices kept for this user; only the latest read counts. */
let latest = 0;
async function load() {
  const ticket = ++latest;
  const editTicket = edits;
  const pendingAtStart = pending;
  try {
    const kept = await readPrefs();
    if (ticket !== latest) return;
    // A choice made while this read was under way, or a write still pending when it started, is
    // newer than what storage gave back: keep the local choice.
    if (edits === editTicket && pendingAtStart === 0) prefs = kept;
  } catch (error) {
    // Unexpected data or a broken host call must not fail the whole settings page: keep the choices.
    console.error(error);
  }
  syncControls();
}

nt.on("context", () => {
  const key = `${nt.context.language}|${nt.context.theme?.dark === true}`;
  if (key !== controlsKey) drawControls();
});

drawControls();
void load();
