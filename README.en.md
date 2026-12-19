# Home

A **home page** of its own for NextTodo: one page that lays out the **completion heatmap** and five **action, structure and review cards** (Needs attention, Next 7 days, This week, Project focus, This month), in an order you can drag into place in settings. It takes no room in Next and only reads your tasks; every setting decides what this page shows and in which order.

[中文](README.md)

![Home](docs/home-wide.png)

## What it does

- **A plugin home page**: an entry called “Home” sits before Settings in the sidebar (bottom bar on phones) and opens straight onto this page.
- **One shell, one width**: the six cards on the home page — Completion heatmap, Needs attention, Next 7 days, This week, Project focus and This month — share the same card shell and the same column width (820 px on ordinary computers, the full content column on phones), each taking the shape of its own data and its semantic tone as a big-type card: Needs attention is a berry band over a scrollable list, Next 7 days is an ink inverse card, the heatmap is a paper card with the standard done-green calendar board, This week is a tangerine band over paper day tiles, Project focus is a violet band over paper folder-coloured blocks, and This month is a solid done-green card. Colour blocks tied to folders use the folder's own colour where it has one — presets follow the theme and dark mode, custom `#rrggbb` stays as it is — falling back to the semantic tones or three steps of the done green otherwise; solid bands are mixed from the theme's tones and text colour, so light and dark are negatives of each other. **Large screens**: on a broad desktop window (NextTodo's wide layout with more than 1120 px of page width) the page follows `nt.context.layout` and opens onto a canvas of about 1120 px — Needs attention, This week and Project focus turn into a left solid band beside paper content (the scrolling list, the seven day tiles, the folder blocks), the heatmap becomes a wall calendar of about 15 px squares, and Next 7 days and the month statistics step up; narrower windows and phones keep the original column.
- **Completion heatmap**: the standard layout of the earlier version, restyled in the big-type language — a large total for the range (e.g. “623 done”) with days that have completions and the best streak beneath, and the current range / year at the top right (in calendar-year mode, when past years have records, it opens NextTodo's own menu). Below is the standard calendar board — **7 rows, Monday to Sunday, and one column per week (about 53 columns)** — with months across the top (every other month on phones) and “Mon / Wed / Fri” down the left, the squares scaling with the card (about 5 px on a phone, 11 px on a computer, 15 px on a large screen). Each day's completion count steps up a fixed ramp (1 / 2–3 / 4–5 / 6+) of the done green; a day with nothing done keeps a quiet wash; today wears a thin ink ring without changing its level; future days in a calendar year are only the faintest outlines and in rolling mode days after today stay empty. Hover or tap any square for its date and count (future squares say upcoming). The footer reads “One square, one day” on the left and a five-step Less → More legend on the right. Two ranges: **Rolling** (default, 53 weeks ending with this week, nothing after today) and **Calendar year** (January to December, future faint).
- **Cards** (all on by default, each switchable and draggable into any order in settings):
  - **Needs attention**: a full-width berry band at the top holds the title and total over three large counts — overdue, due today and blocked. Below sits every item in 48 px rows (four show at once, a slender scroll rail with a moving thumb marks the scroll, the footer says “scroll for all”, and scrolling to the end reaches every item): a 4 px urgency tick (berry for overdue, tangerine for due today, violet for blocked), the title with the folder's colour dot and name, and the due text on the right; tap a row to open the task, nothing is ticked off here.
  - **Next 7 days**: the whole card inverts to ink (and turns back into a paper card in dark mode), with the total at the top right. Seven columns show each day's due count from tomorrow: the figure on top, a 26 px cream bar up to 104 px tall, weekday and date below; the busiest day takes a brighter figure and a solid bar, and a day with nothing due keeps a 3 px dash and cannot be clicked. **A bar with tasks opens that day's list**: under the chart a panel headed with the date and how many fall due (“Sun, Dec 20 · 3 tasks due”) and a collapse button lists each task with its folder's colour dot, title, folder (blocked tasks are marked), due time and a chevron — tap a row to open the task in NextTodo; tap the same day again or the collapse button to close. More than four tasks scroll inside the panel under a slim rail. The footer reads “After today · tap a bar for tasks” and names the busiest day.
  - **This week**: a full-width **tangerine band** (the tone of today) holds the title, the 108 px hero figure and its change against the same point last week on a paper chip (emerald when up, berry when down, neutral when level). Below the band, the line under the figure gives the comparison; the paper body holds seven day tiles 68 px tall from Monday to Sunday — today is the solid done-green tile, days gone by wear the quiet wash, and future days are outlined with a dash. Early in the week it compares with the same point last week only, so a short week is not made to look like a drop.
  - **Project focus**: a full-width **violet band** (the tone of plans and structure) holds the title, the 88 px total for the last 30 days and its note. The paper body below carries the last 30 days of completions (today included) rolled up to the top-level folder — a subfolder counts toward its root — as full-width blocks sized by share, printing each percentage, folder name and count (a very small block shrinks its percentage so it is not cut off). A folder with a colour of its own (a preset that follows the theme, or `#rrggbb`) uses it; folders without one take three steps of the done green, busiest deepest, while the rest merge into Other and completions without a folder sit with it in neutral grey. On narrow cards (phone and tablet widths) the strip becomes a slender bar with a 2×2 legend under it that keeps every dot, name, count and share. History follows the folder a task is in now.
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
- **How the heatmap counts**: the same completion records as the other cards — a done task's `done_at`, plus every recorded completion of a repeating task (deleted ones left out) — grouped by local calendar day. Rolling uses this week as its last column and reaches 53 weeks back (Monday of the week 52 weeks ago through today), leaving days after today empty; Calendar year covers January 1 to December 31 (padded to whole weeks, days outside the year left empty and future days faint) and can switch to past years with completions. Levels are fixed at 1, 2–3, 4–5 and 6+; the best streak is the longest run of consecutive days with a completion inside the range (future and out-of-range days break it); today and future days add nothing to the count.
- **How the cards count**: Needs attention and Next 7 days look only at open tasks (ready or waiting on a prerequisite). Next 7 days starts tomorrow and does not include today; it uses the current due date (a due date generated only after a prerequisite is done is not counted), and tapping a bar with tasks lists every task due that day (blocked ones are marked). This week starts on Monday and compares with the same weekday point last week, by local calendar day. Project focus counts completions by the same rule over the last 30 days (today included), rolls subfolders into their top-level folder and follows the folder a task is in now. This month uses the local calendar and compares with the 1st through the same day of last month (the month's last day when shorter); its daily average is done ÷ active days, to one decimal. Folder colours in Needs attention and Project focus come from the folder settings: presets follow the theme and dark mode, custom colours stay as they are, and folders without one fall back to the semantic tones or the done-green steps.
- **Large-screen layout**: follows NextTodo's `nt.context.layout` and the page's real width; when the page is wider than 1120 px in the wide layout it expands to a 1180 px canvas (about 1120 px of content) and the cards take their large-screen step — Needs attention, This week and Project focus become a left solid band beside paper content, the heatmap becomes a wall calendar of about 15 px squares and the rest steps up; every other width keeps the 820 px column, with phones filling the content column.
- **Not inside Next**: the plugin only adds its own home page and settings page; it does not touch the list or the top of Next.
- **Permissions**: `read` only, nothing is ever written; display choices (each card's switch and order, the heatmap range) live in `nt.storage` and sync across your devices.
- **Compatibility**: API 1.2, works on phones and computers.

## Versions

Currently **v2.2.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
npm run docs           # re-shoot docs/ screenshots from the built pages
```

Source lives in `src/`, styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts`, `src/insight-text.ts` and `src/settings-text.ts`. The plain-text introduction shown in NextTodo's plugin details lives in `intro/`; `scripts/pack-intro.mjs` swaps it into the package at build time. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
