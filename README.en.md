# Home

A **home page** of its own for NextTodo: one page that lays out the **completion heatmap** and five **action, structure and review cards** (Needs attention, Next 7 days, This week, Project focus, This month), in an order you can drag into place in settings. It takes no room in Next and only reads your tasks; every setting decides what this page shows and in which order.

[中文](README.md)

![Home](docs/home-wide.png)

## What it does

- **A plugin home page**: an entry called “Home” sits before Settings in the sidebar (bottom bar on phones) and opens straight onto this page.
- **One card shell, one width**: the six cards on the home page — Completion heatmap, Needs attention, Next 7 days, This week, Project focus and This month — share the same card shell and the same column width (820 px on ordinary computers, the full content column on phones), each taking the shape of its own data as a big-type card: a solid alert band, an ink inverse card, hero figures facing their change, full-width folder-coloured blocks, a solid done-green month, and for the heatmap a full-year board of squares inside the same shell. Colour blocks tied to folders use the folder's own colour where it has one — presets follow the theme and dark mode, custom `#rrggbb` stays as it is — falling back to the semantic tones or three steps of the done green otherwise; solid blocks are mixed from the theme's tones and text colour, so light and dark are negatives of each other. **Large screens**: on a broad desktop window (NextTodo's wide layout with more than 1120 px of page width) the page follows `nt.context.layout` and opens onto a canvas of about 1120 px — Needs attention turns into a solid alert column beside its scrolling list, the seven bars, day tiles, folder blocks, hero figures and month statistics step up, and the month's three statistics become one hairline-divided strip; narrower windows and phones keep the original column.
- **Completion heatmap**: the card reads like the other big-type cards — a large total for the range (e.g. “623 done”), a line beneath with days that have completions and the best streak, and the current range / year at the top right (in calendar-year mode, when past years have records, it opens NextTodo's own menu). Below sits a **12-row × 31-column** board of the whole year: one row per month, one column per day of the month, with squares scaling to the card (about 7 px on a phone, about 20 px rounded squares on a computer, about 27 px on a large screen). Each day's completion count steps up a fixed ramp (1 / 2–3 / 4–5 / 6+) of the done green; a day with nothing done keeps a quiet wash; today wears a thin ink ring without changing its level; future days stay as the faintest outlines. Hover or tap a square for its date and count. The footer reads “One square, one day” on the left and a five-step Less → More legend on the right. Two ranges: **Rolling** (default, the twelve months ending with this month, no gaps) and **Calendar year** (Jan–Dec, the future faint).
- **Cards** (all on by default, each switchable and draggable into any order in settings):
  - **Needs attention**: a full-width berry band at the top holds the title and total over three large counts — overdue, due today and blocked. Below sits every item in 48 px rows (four show at once, a slender scroll rail with a moving thumb marks the scroll, the footer says “scroll for all”, and scrolling to the end reaches every item): a 4 px urgency tick (berry for overdue, tangerine for due today, violet for blocked), the title with the folder's colour dot and name, and the due text on the right; tap a row to open the task, nothing is ticked off here.
  - **Next 7 days**: the whole card inverts to ink (and turns back into a paper card in dark mode), with the total at the top right. Seven columns show each day's due count from tomorrow: the figure on top, a 26 px cream bar up to 104 px tall, weekday and date below; the busiest day takes a brighter figure and a solid bar, and a day with nothing due keeps a 3 px dash. The footer reads “By due date · after today” and names the busiest day.
  - **This week**: a 108 px hero figure faces the change against the same point last week (“vs. last week +50%” in large emerald; berry when down), with the comparison on the line below. Under that, seven day tiles 68 px tall run Monday to Sunday — today is the solid done-green tile, days gone by wear the quiet wash, and future days are outlined with a dash. Early in the week it compares with the same point last week only, so a short week is not made to look like a drop.
  - **Project focus**: where the last 30 days of completions (today included) went — rolled up to the top-level folder, so a subfolder counts toward its root. Under an 88 px total sits a full-width strip of 88 px blocks sized by share, printing each percentage, folder name and count. A folder with a colour of its own (a preset that follows the theme, or `#rrggbb`) uses it; folders without one take three steps of the done green, busiest deepest, while the rest merge into Other and completions without a folder sit with it in neutral grey. On narrow cards (phone and tablet widths) the strip becomes a slender bar with a 2×2 legend under it that keeps every dot, name, count and share. History follows the folder a task is in now.
  - **This month**: a solid done-green card (light mint with dark text in dark mode), “vs. last month +86%” at the top right, then the 96 px total and last month's comparison; three hairline-divided statistics hold active days, the daily average (done ÷ active days, to one decimal) and the busiest day (the earliest when tied).
- **Follows the theme**: light and dark adapt by themselves and the ink card and solid blocks are negatives of each other; it stays readable on the glass theme too. Chinese and English; layouts for phones and computers.
- **Settings**: only switches, ordering and choices — one **Cards** section lists all six cards (Needs attention, Next 7 days, Completion heatmap, This week, Project focus, This month): each row has a drag handle on the left (drag it, or focus it and press ↑ ↓, to reorder) and a switch on the right; order and switches live in `nt.storage` and sync across devices. Below, **Completion heatmap** only chooses the range (Rolling / Calendar year). There is no preview inside settings; open the home page to see the result.

## Screenshots

### Computer

| Light | Dark |
| :---: | :---: |
| ![Computer · light](docs/home-wide.png) | ![Computer · dark](docs/home-dark.png) |

Glass theme (light):

![Computer · glass light](docs/home-glass.png)

Large desktop window (1280 px, the cards widening to about 1120 px):

![Computer · large](docs/home-large.png)

### Phone

| Light | Dark |
| :---: | :---: |
| ![Phone · light](docs/home-phone.png) | ![Phone · dark](docs/home-phone-dark.png) |

### All cards: Needs attention · Next 7 days · Completion heatmap · This week · Project focus · This month

| Computer | Phone |
| :---: | :---: |
| ![All cards · computer](docs/cards.png) | ![All cards · phone](docs/cards-phone.png) |

### Completion heatmap

| Computer (calendar year) | Phone (rolling) |
| :---: | :---: |
| ![Completion heatmap · computer](docs/heat-wide.png) | ![Completion heatmap · phone](docs/heat-phone.png) |

### Settings

![Settings](docs/settings.png)

## Install

In NextTodo: **Settings → Plugins → Add plugin**, paste:

```
https://github.com/Oahgnoh/nexttodo-allenhome
```

It checks for updates by itself after installing; you can also download `plugin.zip` from [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases).

## Notes

- **Only your own tasks count**: your own folders, plus tasks in shared folders you can edit that are unassigned or assigned to you; hidden plugin folders and read-only shares are left out.
- **How the heatmap counts**: the same completion records as the other cards — a done task's `done_at`, plus every recorded completion of a repeating task (deleted ones left out) — grouped by local calendar day. Rolling covers the twelve months ending with this month, from the 1st through today; Calendar year covers January 1 to December 31 and can switch to past years with completions. Levels are fixed at 1, 2–3, 4–5 and 6+; the best streak is the longest run of consecutive days with a completion inside the range; today and future days add nothing to the count.
- **How the cards count**: Needs attention and Next 7 days look only at open tasks (ready or waiting on a prerequisite). Next 7 days starts tomorrow and does not include today; it uses the current due date (a due date generated only after a prerequisite is done is not counted). This week starts on Monday and compares with the same weekday point last week, by local calendar day. Project focus counts completions by the same rule over the last 30 days (today included), rolls subfolders into their top-level folder and follows the folder a task is in now. This month uses the local calendar and compares with the 1st through the same day of last month (the month's last day when shorter); its daily average is done ÷ active days, to one decimal. Folder colours in Needs attention and Project focus come from the folder settings: presets follow the theme and dark mode, custom colours stay as they are.
- **Large-screen layout**: follows NextTodo's `nt.context.layout` and the page's real width; when the page is wider than 1120 px in the wide layout it expands to a 1180 px canvas (about 1120 px of content) and the cards take their large-screen step; every other width keeps the 820 px column, with phones filling the content column.
- **Not inside Next**: the plugin only adds its own home page and settings page; it does not touch the list or the top of Next.
- **Permissions**: `read` only, nothing is ever written; display choices (each card's switch and order, the heatmap range) live in `nt.storage` and sync across your devices.
- **Compatibility**: API 1.2, works on phones and computers.

## Versions

Currently **v2.1.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
npm run docs           # re-shoot docs/ screenshots from the built pages
```

Source lives in `src/`, styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts`, `src/insight-text.ts` and `src/settings-text.ts`. The plain-text introduction shown in NextTodo's plugin details lives in `intro/`; `scripts/pack-intro.mjs` swaps it into the package at build time. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
