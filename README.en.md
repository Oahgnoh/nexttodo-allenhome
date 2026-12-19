# Overview

An **overview page** of its own for NextTodo: two switcher tabs at the top — **Cards** and **Yearly heatmap**. The Cards tab holds five **action, structure and review cards** (default order: This month, Needs attention, Next 7 days, This week, Project focus) that you can drag into order in settings; the heatmap tab is one full **Yearly heatmap** card. It takes no room in Next and only reads your tasks; every setting decides what the two tabs show, in which order and in which style.

[中文](README.md)

![Overview](docs/home-wide.png)

## What it does

- **A plugin overview page**: an entry called “Overview” sits before Settings in the sidebar (bottom bar on phones) and opens straight onto this page.
- **Two tabs at the top**: the top of the page is NextTodo's own switcher — **Cards** and **Yearly heatmap** — and the tab you picked is remembered (`home.tab`), so the next visit opens on it. The two tabs are independent and share the same column and card shell.
- **Cards** (all on by default, in the order This month → Needs attention → Next 7 days → This week → Project focus; each switchable and draggable into any order in settings):
  - **Needs attention**: a full-width berry band at the top holds the title and total over three large counts — overdue, due today and blocked. Below sits every item in 48 px rows (four show at once, a slender scroll rail with a moving thumb marks the scroll, the list fades at its top and bottom edges, the footer says “scroll for all”, and scrolling to the end reaches every item): a 4 px urgency tick (berry for overdue, tangerine for due today, violet for blocked), the title with the folder's colour dot and name, and the due text on the right; tap a row to open the task, nothing is ticked off here.
  - **Next 7 days**: the whole card inverts to ink (and turns back into a paper card in dark mode), with the total at the top right. Seven columns show each day's due count from tomorrow: the figure on top, a 26 px cream bar up to 104 px tall, weekday and date below; the busiest day takes a brighter figure and a solid bar, and a day with nothing due keeps a 3 px dash and cannot be clicked. **A bar with tasks opens that day's list**: under the chart a panel headed with the date and how many fall due (“Sun, Dec 20 · 3 tasks due”) and a collapse button lists each task with its folder's colour dot, title, folder (blocked tasks are marked), due time and a chevron — tap a row to open the task in NextTodo; tap the same day again or the collapse button to close. More than four tasks scroll inside the panel under a slim rail, fading at the top and bottom edges. The footer reads “After today · tap a bar for tasks” and names the busiest day.
  - **This week**: a quiet paper card. At the top right a capsule reads “vs. last week +50%” — done green when up, berry when down, neutral when level; under the title a line reads “18 done this week · 12 by now last week”. The body is seven pairs of slim columns, Monday to Sunday: **this week** in solid done green and **last week** in pale ink (the same weekday last week), both scaled to the shared maximum across the week, with a hairline baseline running under all seven pairs; today's column wears a quiet wash and future days keep just the date and a dash. The footer carries a “This week / Last week” dot legend on the left and “Each day vs. the same weekday last week” on the right. Early in the week only the same point last week is used for the change, so a short week is not made to look like a drop.
  - **Project focus**: a quiet paper card. The total for the last 30 days sits at the top right, under it a slim share bar of the completions rolled up to the top-level folder (rounded segments about 12 px tall, sized by share), then a row-by-row list — folder colour dot, folder name, count and percentage (hairline-separated, with a full tooltip on hover). A subfolder counts toward its root (工作 › 汇报 goes into 工作). A folder with a colour of its own (a preset that follows the theme, or `#rrggbb`) uses it; folders without one take three steps of the done green, busiest deepest, while the rest merge into Other and completions without a folder sit with it in neutral grey. History follows the folder a task is in now.
  - **This month**: a solid done-green card (light mint with dark text in dark mode), “vs. last month +86%” at the top right, then the 96 px total and last month's comparison; three hairline-divided statistics hold active days, the daily average (done ÷ active days, to one decimal) and the busiest day (the earliest when tied). On a large screen each statistic keeps its label and value close together with a wide gap to the next group, so a figure never reads as part of the next label. It is the only card on the page that keeps the big-number reading; the other cards use quieter shapes fitted to their own data.
- **Yearly heatmap** (the whole second tab of the overview page, and the second tab of settings):
  - **Head**: the title on the left; on the right the range and a quiet **Share card** control — “Last 12 months” for the rolling range, “2026” for a calendar year (when past years have completions it opens NextTodo's own menu to pick one). Share card sits in the same row as the range as a ghost button (icon plus label, icon only at the narrowest width) rather than taking a line of its own (hidden in the empty state). The line below holds just the tagline “Every square is a day you kept going”; then four stat tiles — **done**, **active days**, **completion** (days with a completion ÷ elapsed days in the range) and **best streak** (the longest run of consecutive active days) — each with a hover definition, figures in the deepest step of the chosen palette on a faint wash, folding to two columns on narrow screens.
  - **Two layouts** (picked in settings, “Year calendar” by default):
    - **Year calendar**: one board for the whole year. On phones it stands upright — twelve month columns by days 1–31, months on top and day numbers down the left; on computers it lies across — twelve month rows by 31 day columns, days 1–31 on top and months down the left. Squares are **always square** (height follows width), never stretched into rectangles by the screen: about 20 px on phones and 21–24 px on computers, centred and growing with the card.
    - **Month calendars**: twelve separate small month calendars, each aligned in seven weekday columns (always six rows, so the months line up); three across on phones, four at medium width, six on computers — squares stay square here too. Each month's head shows the month's total on the right (such as “Jan '26 · 77 done”).
  - **Squares show colour only, no numbers**: a fixed four-step ramp by that day's completions — 1, 2–3, 4–5, 6+ — each step a hand-tuned solid colour of the chosen palette, spaced wide in lightness so neighbouring steps read as clearly different colours at a glance; a day with nothing done keeps a very pale neutral wash; today wears a thin ink ring without changing its step; future days keep only the faintest outline; hover or tap any square to see its date and count (today says “Today”, future squares say upcoming). The footer keeps “One square, one day” on the left and the five-step Less → More legend on the right.
  - **Six vivid palettes**: Amber (default), Gold, Ocean, Mint, Violet and Rose. Colours keep the hand-tuned four-step approach of the earlier overview component's last version: each palette has four solid colours for light and four for dark — light steps pressing deeper from pale apricot to a deep tone, dark steps lifting from a dim ground to a bright one. Amber, Ocean, Mint, Violet and Rose keep that version's warm orange, lake blue, pine green, iris violet and rose picks; Gold is tuned fresh along the same lightness ladder, and this version spreads the four steps wider in lightness so neighbouring steps do not merge into one block of colour. Squares, stat figures and the four preview dots in settings share the same values (written to `--heat-1…4` by script) — no more translucent overlays, so colours match across light, dark and glass themes and in the exported poster.
  - **Two ranges**: **Rolling** (default; the twelve whole months ending with this month, no gaps, days after today only outlined faintly) and **Calendar year** (January to December, future days faint; past years with completions can be picked from the card). Month labels on the year board use the short month names so rolling ranges crossing a new year never clip in narrow columns.
  - **Generate a yearly heat card**: the **Share card** control at the right of the head (hidden in the empty state) turns the current layout, palette, range and selected year into a savable, shareable poster. With the year calendar it draws a landscape poster of the whole year (exported as a 2160×1806 2× PNG); with month calendars it draws a portrait poster of twelve small calendars (2160×2482). The header reads “Overview · Yearly heat” with the range, then the total done, three readouts (active days / completion rate / best streak), the board, the Less → More legend and the as-of date; light theme uses a warm paper ground, dark theme an ink-green one. It opens in a preview dialog first (Esc, clicking the scrim or the top-right close button closes it; focus stays inside the dialog and returns to the button): **Save image** stores the PNG through NextTodo's `nt.files.save` (such as `overview-heat-2026.png`, or `overview-heat-last-12-months.png` for rolling). **Share** appears only on touch devices that report system sharing (`nt.context.can.share`) and hands the image straight to the share sheet; computers show Save only, where browser sharing of image files is unreliable.
- **Follows the theme**: light, dark and glass adapt by themselves, with Chinese and English and layouts for phones and computers. On a large desktop window (NextTodo's wide layout with more than 1120 px of page width) the page opens onto a canvas of about 1120 px and the cards, type, squares and charts step up through their own container queries (the year calendar reaches about 24 px squares).
- **Settings**: only switches, ordering and choices, behind the same two NextTodo switcher tabs — **Cards** and **Yearly heatmap** — and the section you were on is remembered too (`home.settingsTab`), so the next visit opens straight onto it:
  - **Cards**: five rows in the saved order (default: This month, Needs attention, Next 7 days, This week, Project focus), shown in that order as soon as the page opens; each has a drag handle on the left (drag it, or focus it and press ↑ ↓ to keep moving the same card — focus stays on the handle) and a switch on the right.
  - **Yearly heatmap**: **Layout** (Year calendar / Month calendars, with the current layout's explanation under the row), **Range** (Rolling / Calendar year) and **Palette** (six swatches showing four preview dots and the name, the dots following the light / dark theme, the active one outlined in the theme colour, picked by tap or arrow keys).
  - Order, switches and heatmap choices live in `nt.storage` and sync across your devices. There is no preview inside settings; open the overview page to see the result.

## Screenshots

### Computer

| Light | Dark |
| :---: | :---: |
| ![Computer · light](docs/home-wide.png) | ![Computer · dark](docs/home-dark.png) |

Glass theme (light):

![Computer · glass light](docs/home-glass.png)

Large desktop window (1280 px, content widening to about 1120 px):

![Computer · large](docs/home-large.png)

### Phone

| Light | Dark |
| :---: | :---: |
| ![Phone · light](docs/home-phone.png) | ![Phone · dark](docs/home-phone-dark.png) |

### Yearly heatmap

| Computer (calendar year · year calendar across) | Phone (rolling · year calendar upright) |
| :---: | :---: |
| ![Yearly heatmap · computer](docs/heat-wide.png) | ![Yearly heatmap · phone](docs/heat-phone.png) |

| Month calendars (computer) | Month calendars (phone) |
| :---: | :---: |
| ![Yearly heatmap · months](docs/heat-months.png) | ![Yearly heatmap · phone months](docs/heat-phone-months.png) |

Ocean palette (computer):

![Yearly heatmap · ocean palette](docs/heat-ocean.png)

### Yearly heat card

The preview dialog after tapping “Share card”:

![Yearly heat card · preview dialog](docs/heat-card-dialog.png)

| Year calendar poster (exported PNG) | Month calendars poster (exported PNG) |
| :---: | :---: |
| ![Yearly heat card · year](docs/heat-card-year.png) | ![Yearly heat card · months](docs/heat-card-months.png) |

### Settings

| Cards tab | Yearly heatmap tab |
| :---: | :---: |
| ![Settings · cards](docs/settings.png) | ![Settings · yearly heatmap](docs/settings-heat.png) |

## Install

In NextTodo: **Settings → Plugins → Add plugin**, paste:

```
https://github.com/Oahgnoh/nexttodo-allenhome
```

It checks for updates by itself after installing; you can also download `plugin.zip` from [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases).

## Notes

- **Only your own tasks count**: your own folders, plus tasks in shared folders you can edit that are unassigned or assigned to you; hidden plugin folders and read-only shares are left out.
- **How the heatmap counts**: the same completion records as the other cards — a done task's `done_at`, plus every recorded completion of a repeating task (deleted ones left out) — grouped by local calendar day. Rolling uses the month of today as its last month and covers twelve whole months back (from the 1st eleven months ago through the end of this month), with days after today only outlined faintly; Calendar year covers January 1 to December 31, future days faint, and can switch to past years with completions. Steps are fixed at 1, 2–3, 4–5 and 6+; the best streak is the longest run of consecutive days with a completion inside the range (future and out-of-range days break it) and shows in its stat tile; today and future days add nothing to the count; completion is active days ÷ elapsed days in the range (the whole year for a past year); each month's total on the month calendars is that month's completions. A layout stored by an older version (“Auto” or “Weeks”) falls back to the Year calendar. The six palettes are hand-tuned fixed values (four solid steps each for light and dark) and do not follow the accent colour or folder colours.
- **Exporting an image**: the yearly heat poster is drawn in the page with Canvas (no external service), generated on the spot from the current layout, palette, range, year and light / dark theme; “Save image” goes through `nt.files.save` and “Share” through `nt.device.share` (shown only on touch devices that support system sharing, passing just the title and the image file). It adds no storage keys and writes no task data.
- **How the cards count**: Needs attention and Next 7 days look only at open tasks (ready or waiting on a prerequisite). Next 7 days starts tomorrow and does not include today; it uses the current due date (a due date generated only after a prerequisite is done is not counted), and tapping a bar with tasks lists every task due that day (blocked ones are marked). This week starts on Monday and compares each day with the same weekday last week; both weeks' bars are scaled to the shared maximum over the seven days, and the change early in the week uses only the same point last week. Project focus counts completions by the same rule over the last 30 days (today included), rolls subfolders into their top-level folder and follows the folder a task is in now. This month uses the local calendar and compares with the 1st through the same day of last month (the month's last day when shorter); its daily average is done ÷ active days, to one decimal. Folder colours come from the folder settings: presets follow the theme and dark mode, custom colours stay as they are, and folders without one fall back to the semantic tones or the done-green steps.
- **Large-screen layout**: follows NextTodo's `nt.context.layout` and the page's real width; when the page is wider than 1120 px in the wide layout it expands to a canvas of about 1120 px, keeping the cards in one column while type, squares and charts step up through their container queries; every other width keeps the 820 px column, with phones filling the content column.
- **Not inside Next**: the plugin only adds its own overview page and settings page; it does not touch the list or the top of Next.
- **Permissions**: `read` only, nothing is ever written; display choices (the open tab `home.tab`, the open settings tab `home.settingsTab`, each card's switch and order, the heatmap range `home.heatMode`, layout `home.heatStyle` and palette `home.heatPalette`) live in `nt.storage` and sync across your devices.
- **Compatibility**: API 1.2, works on phones and computers.

## Versions

Currently **v3.5.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
npm run docs           # re-shoot docs/ screenshots and the packaged screens/ introduction shots
```

Source lives in `src/` (heatmap palettes in `src/palettes.ts`, poster drawing and dialog in `src/heat-card.ts`), styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts`, `src/insight-text.ts` and `src/settings-text.ts`. The introduction shown on the plugin's page in NextTodo lives in `intro/` (`README.md` in Chinese, `README.en.md` in English): by NextTodo's rules the title and language-link line are left out and only the first 4 lines show until expanded, so it opens with one paragraph on what the plugin does before the sections. `plugin.json`'s one-line description says what it does too, and the five screenshots at the top of the page are the PNGs in `screens/` (at most five), generated by `scripts/shots.mjs`. `scripts/pack-intro.mjs` swaps `intro/` into the package at build time. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
