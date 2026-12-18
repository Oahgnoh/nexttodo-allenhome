# Home

A **home page** of its own for NextTodo: one page that lays out the **overview strip**, the **completion heatmap** and a few **action, structure and review cards** (Needs attention, Next 7 days, This week, Project focus, This month) for you. It takes no room in Next and only reads your tasks; every setting decides what this page shows.

[中文](README.md)

![Home](docs/home-wide.png)

## What it does

- **A plugin home page**: an entry called “Home” sits before Settings in the sidebar (bottom bar on phones) and opens straight onto this page.
- **One card shell, one width**: every card on the home page — the overview strip, Needs attention, Next 7 days, the Standard / Simple / Detailed heatmap, This week, Project focus and This month — shares the same card shell and the same column width (820 px on computers, the full content column on phones). The five extra cards share a **split dashboard** layout: a narrow left rail with the hero figure and key comparison, the chart or list on the right, stacked top to bottom on phones, with one type, spacing and footer scale. Colour blocks tied to folders (the folder dots in Needs attention; the donut, proportion bar and progress fills in Project focus) use the folder's own colour where it has one — presets follow the theme and dark mode, custom `#rrggbb` stays as it is — falling back to the semantic tones otherwise; new cards follow the same rule.
- **Overview strip**: overdue, to do today, done today and today's total, with today's completion rate. Three styles: Blocks (default), Quad, Columns; a Simple switch keeps just the four numbers.
- **Completion heatmap** in three styles:
  - **Standard**: the familiar card — months, weekday gutter, totals and legend all inside it.
  - **Simple**: the grid only, without months, note or legend.
  - **Detailed (default)**: a card too — a reading head (how many done, on how many days, the best streak) over the grid, with the year switch on its right. On a computer the cells cap at 12 px and the column lines up with the headline; on a phone it becomes a calendar of months by rows and days by columns, with larger squares and no sideways scrolling. Today wears a hairline ring; hover or tap a square for that day's count.
  - All three share two layouts — **rolling year** (default, the last 12 months) and **calendar year** (Jan 1 to Dec 31, past years switchable) — and six palettes: Pine (default), Amber, Lake, Iris, Rose, Graphite.
- **More cards** (on by default, each switchable):
  - **Needs attention**: every task that is overdue, due today or blocked by a prerequisite sits in one scrollable list (about four rows show at once, a slender scroll rail with a thumb marks the scroll, the footer says “scroll for all”, and scrolling to the end reaches every item). The rail carries the total and the three-way breakdown; berry red for overdue, tangerine for due today, violet for blocked; a folder's dot takes the folder's own colour when it has one (the urgency tone otherwise); tap a row to open the task, nothing is ticked off here.
  - **Next 7 days**: the rail carries the 7-day total and the busiest day; on the right, how many are due each day from tomorrow in seven columns that line up with This week's day tiles. Each day holds a quiet track; the violet bar fills up from its base and scales to the busiest day, whose track and bar take an extra emphasis; a day with nothing due keeps its empty track, no bar. The busiest day is named in the footer.
  - **This week**: the rail carries the hero figure (sharing the detailed heatmap's scale) and the same point last week; the change against last week sits in the top-right chip (up in emerald, down in berry red); seven day tiles run from Monday to Sunday — only days gone by are filled, today is ringed inside its tile in the primary colour without changing the tile's size, and future days stay blank. Early in the week it compares with the same point last week only, so a short week is not made to look like a drop.
  - **Project focus**: where the last 30 days of completions (today included) went — rolled up to the top-level folder, so a subfolder counts toward its root. The rail holds a donut; the right lists each folder with its count, share and a progress bar. A folder with a colour of its own (a preset that follows the theme, or `#rrggbb`) uses it for its donut slice, dot and progress fill; folders without one take three steps of the done green, busiest deepest, and the rest merge into Other in a neutral wash. Completions without a folder fall under No folder; history follows the folder a task is in now.
  - **This month**: the rail carries done from the 1st to today (the hero figure shares the detailed heatmap's scale) and the same point last month; the top-right chip shows the change against last month (the 1st through the same day; up in emerald, down in berry red); three quiet stat tiles hold active days, the daily average (done ÷ active days) and the busiest day (the earliest when tied).
- **Follows the theme**: light and dark adapt by themselves; on the glass theme's light cards the empty squares use a wash of the text colour and stay visible. Chinese and English; layouts for phones and computers.
- **Settings**: only switches and choices — the Cards and More cards sections switch the seven cards on or off (overview strip, completion heatmap, Needs attention, Next 7 days, This week, Project focus, This month), and the choices below change the overview style or the heatmap's style, layout or colour. There is no preview inside settings; open the home page to see the result.

## Screenshots

### Detailed · computer

| Light | Dark |
| :---: | :---: |
| ![Detailed · light](docs/home-wide.png) | ![Detailed · dark](docs/home-dark.png) |

Glass theme (light):

![Detailed · glass light](docs/home-glass.png)

### Detailed · phone

| Light (calendar year) | Dark (calendar year) | Rolling year |
| :---: | :---: | :---: |
| ![Detailed · phone light](docs/home-phone.png) | ![Detailed · phone dark](docs/home-phone-dark.png) | ![Detailed · phone, rolling](docs/heat-detail-phone.png) |

### More cards: Needs attention · Next 7 days · This week · Project focus · This month

| Computer | Phone |
| :---: | :---: |
| ![More cards · computer](docs/cards-more.png) | ![More cards · phone](docs/cards-more-phone.png) |

### Overview strip: three styles

| Blocks (default) | Quad | Columns |
| :---: | :---: | :---: |
| ![Blocks](docs/overview-tiles.png) | ![Quad](docs/overview-ring.png) | ![Columns](docs/overview-masthead.png) |

### Completion heatmap: standard and simple

| Standard | Simple |
| :---: | :---: |
| ![Standard](docs/heat-standard.png) | ![Simple](docs/heat-simple.png) |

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
- **Done today** includes catch-ups on overdue tasks and early finishes; **today's total** = to do today + done today; with nothing planned today the rate shows “—”.
- **How the more cards count**: Needs attention and Next 7 days look only at open tasks (ready or waiting on a prerequisite). Next 7 days starts tomorrow and does not include today; it uses the current due date (a due date generated only after a prerequisite is done is not counted). This week starts on Monday and compares with the same weekday point last week, by local calendar day. Project focus counts completions by the same rule over the last 30 days (today included), rolls subfolders into their top-level folder and follows the folder a task is in now. This month uses the local calendar and compares with the 1st through the same day of last month (the month's last day when shorter); its daily average is done ÷ active days, to one decimal. Folder colours in Needs attention and Project focus come from the folder settings: presets follow the theme and dark mode, custom colours stay as they are.
- **Not inside Next**: the plugin only adds its own home page and settings page; it does not touch the list or the top of Next.
- **Permissions**: `read` only, nothing is ever written; display choices live in `nt.storage` and sync across your devices.
- **Compatibility**: API 1.2, works on phones and computers.

## Versions

Currently **v1.7.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
npm run docs           # re-shoot docs/ screenshots from the built pages
```

Source lives in `src/`, styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts`, `src/insight-text.ts` and `src/settings-text.ts`. The plain-text introduction shown in NextTodo's plugin details lives in `intro/`; `scripts/pack-intro.mjs` swaps it into the package at build time. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
