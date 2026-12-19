// Settings page: two sections behind the same switcher as the overview page — Cards (each with its
// switch and a drag handle to order them) and Yearly heatmap (layout, palette and range) — all
// kept in nt.storage. Changes take effect on the overview page; there is no preview on this page.
// NextTodo's own rows, switches and segmented controls carry the settings; the sort handle and
// the palette swatches are ours.

import "./settings.css";
import { h } from "./dom";
import { applyPalette } from "./palettes";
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

/** Which section this page opened on last time, kept beside the home page's own tab. */
const TAB_KEY = "home.settingsTab";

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
let tabEdited = false;
let tabSaving: Promise<void> = Promise.resolve();

function readTab(): Promise<"cards" | "heat" | null> {
  return nt.storage
    .get(TAB_KEY)
    .then((value) => (value === "heat" || value === "cards" ? value : null))
    .catch((error) => {
      console.error(error);
      return null;
    });
}

function saveTab(): void {
  const value = settingsTab;
  tabSaving = tabSaving
    .then(() => nt.storage.set(TAB_KEY, value))
    .catch(console.error);
}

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
    const next = seg.value === "heat" ? "heat" : "cards";
    const moved = next !== settingsTab;
    settingsTab = next;
    tabEdited = true;
    drawTabs();
    if (moved) saveTab();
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
  const dark = nt.context.theme?.dark === true;
  for (const btn of buttons) {
    const p = btn.dataset.palette as HeatPalette;
    const on = p === prefs.palette;
    applyPalette(btn, p, dark);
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

/** Puts the rows in the kept order after the stored choices arrive; a drag in progress is left
 * alone until it ends, and a focused handle keeps its focus across the move. */
function syncOrder(): void {
  if (cards.classList.contains("is-sorting")) return;
  const rows = sortRows();
  const byId = new Map(rows.map((row) => [row.dataset.card as CardId, row]));
  const next = prefs.order.map((id) => byId.get(id)).filter((row): row is HTMLElement => Boolean(row));
  for (const row of rows) if (!next.includes(row)) next.push(row);
  if (next.every((row, index) => cards.children[index] === row)) return;
  const active =
    document.activeElement instanceof HTMLElement && cards.contains(document.activeElement)
      ? document.activeElement
      : null;
  const activeRow = active?.closest<HTMLElement>(".sort-row");
  cards.append(...next);
  const activeClass = active?.classList[0];
  if (activeRow?.dataset.card && activeClass) {
    cards
      .querySelector<HTMLElement>(`.sort-row[data-card="${activeRow.dataset.card}"] .${activeClass}`)
      ?.focus({ preventScroll: true });
  }
}

function syncControls(): void {
  syncOrder();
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
 * A load that started earlier keeps any choice changed since, and takes the rest from storage. */
let saving: Promise<void> = Promise.resolve();
const dirty = new Set<keyof Prefs>();
function save<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  dirty.add(key);
  saving = saving.then(() => writePref(key, value)).catch(console.error);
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
    // The row lands where the pointer is, not just one place per event, so a fast drag or a
    // skipped pointer event still leaves it under the pointer.
    const others = sortRows().filter((item) => item !== row);
    const before = others.find((item) => {
      const box = item.getBoundingClientRect();
      return e.clientY < box.top + box.height / 2;
    });
    if (before) {
      if (row.nextElementSibling !== before) cards.insertBefore(row, before);
    } else if (cards.lastElementChild !== row) {
      cards.append(row);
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
    e.preventDefault();
    handle.focus({ preventScroll: true });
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
    // Moving a row takes it out of the DOM, so the browser drops focus to the body; put it back
    // on the handle so the next ↑ ↓ keeps moving the same card.
    handle.focus({ preventScroll: true });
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
  try {
    const [kept, storedTab] = await Promise.all([readPrefs(), readTab()]);
    if (ticket !== latest) return;
    // A choice made while this read was under way is newer than what storage gave back: keep
    // those local choices and take the rest from storage.
    const merged: Prefs = { ...kept };
    for (const key of dirty) (merged as unknown as Record<keyof Prefs, unknown>)[key] = prefs[key];
    prefs = merged;
    if (!tabEdited && (storedTab === "cards" || storedTab === "heat")) settingsTab = storedTab;
  } catch (error) {
    // Unexpected data or a broken host call must not fail the whole settings page: keep the choices.
    console.error(error);
  }
  syncControls();
  drawTabs();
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
  // Light and dark have their own four steps: repaint the swatches when the theme flips.
  syncPalette();
});

drawTabs();
drawControls();
void load();
