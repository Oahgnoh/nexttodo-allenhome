// Settings page: two sections behind the same switcher as the overview page — Cards (each with its
// switch and a drag handle to order them) and Yearly heatmap (layout, palette and range) — all
// kept in nt.storage. Changes take effect on the overview page; there is no preview on this page.
// NextTodo's own rows, switches and segmented controls carry the settings; the sort handle and
// the palette swatches are ours.

import "./styles/palette.css";
import "./settings.css";
import { h } from "./dom";
import {
  asMode,
  asPalette,
  asStyle,
  CARD_IDS,
  DEFAULT_PREFS,
  HEAT_PALETTES,
  HEAT_STYLES,
  MODES,
  readPrefs,
  writePref,
  type CardId,
  type HeatPalette,
  type HeatStyle,
  type Mode,
  type Prefs,
} from "./prefs";
import { settingsText, type SettingsText } from "./settings-text";

const cardsHeading = document.querySelector<HTMLElement>("#cards-heading")!;
const cards = document.querySelector<HTMLElement>("#cards")!;
const cardsHint = document.querySelector<HTMLElement>("#cards-hint")!;
const styleRow = document.querySelector<HTMLElement>("#style-row")!;
const modeRow = document.querySelector<HTMLElement>("#mode-row")!;
const palTitle = document.querySelector<HTMLElement>("#pal-title")!;
const palSub = document.querySelector<HTMLElement>("#pal-sub")!;
const palGrid = document.querySelector<HTMLElement>("#pal-grid")!;
const heatHint = document.querySelector<HTMLElement>("#heat-hint")!;
const tabMount = document.querySelector<HTMLElement>("#settings-tabs-mount")!;
const panelCards = document.querySelector<HTMLElement>("#panel-cards")!;
const panelHeat = document.querySelector<HTMLElement>("#panel-heat")!;

const SHOW_KEY: Record<CardId, "showCare" | "showNext7" | "showWeek" | "showProjects" | "showMonth"> = {
  care: "showCare",
  next7: "showNext7",
  week: "showWeek",
  projects: "showProjects",
  month: "showMonth",
};

let prefs: Prefs = { ...DEFAULT_PREFS, order: [...DEFAULT_PREFS.order] };
let styleSeg: (HTMLElement & { value: string }) | null = null;
let modeSeg: (HTMLElement & { value: string }) | null = null;
let styleSubEl: HTMLElement | null = null;
let modeSubEl: HTMLElement | null = null;
let switches: Partial<Record<CardId, HTMLElement & { checked: boolean }>> = {};
let settingsTab: "cards" | "heat" = "cards";

/** The section switcher, built the way the overview page builds its own: the host's segmented
 * control gets its options before it joins the page. */
function buildTabs(): HTMLElement & { value: string } {
  const t = settingsText(nt.context.language);
  const seg = document.createElement("nt-segmented") as HTMLElement & { value: string };
  seg.id = "settings-tabs";
  seg.setAttribute("aria-label", t.tabsLabel);
  for (const id of ["cards", "heat"] as const) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = id === "cards" ? t.tabCards : t.tabHeat;
    seg.append(option);
  }
  seg.addEventListener("change", () => {
    settingsTab = seg.value === "heat" ? "heat" : "cards";
    drawTabs();
  });
  return seg;
}
const tabSeg = buildTabs();
tabMount.append(tabSeg);

function drawTabs(t: SettingsText = settingsText(nt.context.language)): void {
  tabSeg.setAttribute("aria-label", t.tabsLabel);
  for (const option of Array.from(tabSeg.querySelectorAll("option"))) {
    const text = option.value === "heat" ? t.tabHeat : t.tabCards;
    if (option.textContent !== text) option.textContent = text;
  }
  if (tabSeg.value !== settingsTab) tabSeg.value = settingsTab;
  panelCards.hidden = settingsTab !== "cards";
  panelHeat.hidden = settingsTab !== "heat";
}

function drawHints(t: SettingsText = settingsText(nt.context.language)): void {
  if (styleSubEl) styleSubEl.textContent = t.styleSub[prefs.style];
  if (modeSubEl) modeSubEl.textContent = t.modeHints[prefs.mode];
  heatHint.textContent = t.heatHint;
}

function syncPalette(t: SettingsText = settingsText(nt.context.language)): void {
  palTitle.textContent = t.palTitle;
  palSub.textContent = t.palSub;
  palGrid.setAttribute("aria-label", t.palTitle);
  let buttons = Array.from(palGrid.querySelectorAll<HTMLButtonElement>(".pal-swatch"));
  if (buttons.length !== HEAT_PALETTES.length) {
    buttons = HEAT_PALETTES.map((p) => {
      const btn = h("button", "pal-swatch");
      btn.type = "button";
      btn.dataset.palette = p;
      btn.setAttribute("role", "radio");
      const dots = h("span", "pal-dots");
      dots.setAttribute("aria-hidden", "true");
      for (let i = 1; i <= 4; i++) {
        const dot = h("i");
        dot.dataset.level = String(i);
        dots.append(dot);
      }
      btn.append(dots, h("span", "pal-name", t.paletteNames[p]));
      btn.addEventListener("click", () => pickPalette(p, false));
      return btn;
    });
    palGrid.replaceChildren(...buttons);
  }
  for (const btn of buttons) {
    const p = btn.dataset.palette as HeatPalette;
    const on = p === prefs.palette;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-checked", String(on));
    btn.tabIndex = on ? 0 : -1;
    const name = btn.querySelector(".pal-name");
    if (name) name.textContent = t.paletteNames[p];
  }
}

function pickPalette(next: HeatPalette, focus: boolean): void {
  if (building) return;
  if (next !== prefs.palette) {
    prefs = { ...prefs, palette: next };
    save("palette", next);
  }
  syncPalette();
  if (focus) palGrid.querySelector<HTMLButtonElement>(".pal-swatch.is-on")?.focus();
}

function syncControls(): void {
  if (styleSeg && styleSeg.value !== prefs.style) styleSeg.value = prefs.style;
  if (modeSeg && modeSeg.value !== prefs.mode) modeSeg.value = prefs.mode;
  for (const id of CARD_IDS) {
    const sw = switches[id];
    if (sw) sw.checked = prefs[SHOW_KEY[id]];
  }
  syncPalette();
  drawHints();
}

/** Keeps the choice; a write that fails (offline, too many writes) leaves the page as it is.
 * Writes go one after another, so a quick second click can't be overtaken by the first write.
 * `edits` and `pending` let a load that started earlier keep the newer local choice. */
let saving: Promise<void> = Promise.resolve();
let edits = 0;
let pending = 0;
function save<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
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

function grip(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  for (const [x, y] of [
    [5.2, 4],
    [10.8, 4],
    [5.2, 8],
    [10.8, 8],
    [5.2, 12],
    [10.8, 12],
  ]) {
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
    dot.setAttribute("r", "1.3");
    svg.append(dot);
  }
  return svg;
}

function sortRows(): HTMLElement[] {
  return Array.from(cards.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains("sort-row"),
  );
}

/** Keeps the order the rows now sit in, when dragging or the keyboard moved one. */
function commitOrder(): void {
  const next = sortRows().map((row) => row.dataset.card as CardId);
  if (next.join(",") === prefs.order.join(",")) return;
  prefs = { ...prefs, order: next };
  save("order", next);
}

/** Drag a row by its handle, or stand on the handle and press ↑ ↓. The row itself moves in the
 * list while dragging, so the host's own row, switch and focus stay intact. Pointer events are
 * followed on the window: moving a row in the DOM drops pointer capture, so the drag must not
 * depend on the handle receiving the moves. */
function wireSort(row: HTMLElement, handle: HTMLButtonElement): void {
  let pointer: number | null = null;
  const move = (e: PointerEvent): void => {
    if (pointer !== e.pointerId) return;
    const rows = sortRows();
    const index = rows.indexOf(row);
    const prev = rows[index - 1];
    const next = rows[index + 1];
    if (prev) {
      const box = prev.getBoundingClientRect();
      if (e.clientY < box.top + box.height / 2) {
        cards.insertBefore(row, prev);
        return;
      }
    }
    if (next) {
      const box = next.getBoundingClientRect();
      if (e.clientY > box.top + box.height / 2) cards.insertBefore(row, next.nextElementSibling);
    }
  };
  const stop = (e: PointerEvent): void => {
    if (pointer !== e.pointerId) return;
    pointer = null;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", stop);
    window.removeEventListener("pointercancel", stop);
    row.classList.remove("is-dragging");
    cards.classList.remove("is-sorting");
    commitOrder();
  };
  handle.addEventListener("pointerdown", (e) => {
    if (pointer !== null) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointer = e.pointerId;
    row.classList.add("is-dragging");
    cards.classList.add("is-sorting");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  });
  handle.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const rows = sortRows();
    const index = rows.indexOf(row);
    if (e.key === "ArrowUp" && index > 0) cards.insertBefore(row, rows[index - 1]);
    else if (e.key === "ArrowDown" && index < rows.length - 1) {
      cards.insertBefore(row, rows[index + 1].nextElementSibling);
    } else return;
    commitOrder();
  });
}

/** A card row: drag handle and name in the main slot, its description under, the switch at the end. */
function cardRow(
  id: CardId,
  name: string,
  sub: string,
  on: boolean,
  moveLabel: string,
  onToggle: (on: boolean) => void,
): { row: HTMLElement; toggle: HTMLElement & { checked: boolean }; handle: HTMLButtonElement } {
  const row = document.createElement("nt-row") as HTMLElement;
  row.classList.add("sort-row");
  row.dataset.card = id;
  const top = h("span", "sort-top");
  const handle = h("button", "sort-handle");
  handle.type = "button";
  handle.setAttribute("aria-label", moveLabel);
  handle.setAttribute("aria-describedby", "cards-hint");
  handle.append(grip());
  const text = h("span", "sort-text", h("span", "sort-name", name), h("span", "sort-sub", sub));
  top.append(handle, text);
  const toggle = document.createElement("nt-switch") as HTMLElement & { checked: boolean };
  toggle.setAttribute("slot", "end");
  toggle.setAttribute("aria-label", name);
  toggle.checked = on;
  toggle.addEventListener("change", () => onToggle(toggle.checked));
  row.append(top, toggle);
  return { row, toggle, handle };
}

/** The language and theme the controls were built for; a context event that changes the language
 * leaves the rows and their focus alone when only the theme moved. */
let controlsKey = "";
/** Whether the current row set is mid-rebuild, so a switch event from a detached row is ignored. */
let building = false;

function drawControls(): void {
  const lang = nt.context.language;
  controlsKey = lang;
  const t: SettingsText = settingsText(lang);

  drawTabs(t);
  cardsHeading.textContent = t.cardsSection;
  cardsHint.textContent = t.cardsHint;

  building = true;
  switches = {};
  const rows: HTMLElement[] = [];
  for (const id of prefs.order) {
    const info = t.cards[id];
    const row = cardRow(
      id,
      info.name,
      info.sub,
      prefs[SHOW_KEY[id]],
      t.moveCard(info.name),
      (on) => {
        if (building || on === prefs[SHOW_KEY[id]]) return;
        prefs = { ...prefs, [SHOW_KEY[id]]: on };
        save(SHOW_KEY[id], on);
      },
    );
    switches[id] = row.toggle;
    wireSort(row.row, row.handle);
    rows.push(row.row);
  }
  cards.replaceChildren(...rows);
  building = false;

  // Heatmap layout: one year calendar or twelve month calendars.
  const styleControl = segmented(t.styleRow, HEAT_STYLES, t.styleNames, prefs.style, (value) => {
    const next: HeatStyle = asStyle(value);
    if (next === prefs.style) return;
    prefs = { ...prefs, style: next };
    drawHints(t);
    save("style", next);
  });
  styleSeg = styleControl;
  const styleSub = subSpan(t.styleSub[prefs.style]);
  styleSubEl = styleSub;
  styleRow.replaceChildren(document.createTextNode(t.styleRow), styleSub, styleControl);

  // Heatmap range: rolling twelve months or a calendar year.
  const modeControl = segmented(t.modeRow, MODES, t.modeNames, prefs.mode, (value) => {
    const next: Mode = asMode(value);
    if (next === prefs.mode) return;
    prefs = { ...prefs, mode: next };
    drawHints(t);
    save("mode", next);
  });
  modeSeg = modeControl;
  const modeSub = subSpan(t.modeHints[prefs.mode]);
  modeSubEl = modeSub;
  modeRow.replaceChildren(document.createTextNode(t.modeRow), modeSub, modeControl);

  syncPalette(t);
  drawHints(t);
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

palGrid.addEventListener("keydown", (e) => {
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  const at = HEAT_PALETTES.indexOf(prefs.palette);
  const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
  const next = HEAT_PALETTES[(at + step + HEAT_PALETTES.length) % HEAT_PALETTES.length];
  pickPalette(asPalette(next), true);
});

nt.on("context", () => {
  if (nt.context.language !== controlsKey) drawControls();
});

drawTabs();
drawControls();
void load();
