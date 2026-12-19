# Home

A **home page** of its own for NextTodo: one page that lays out the **overview strip**, the **completion heatmap** and a few **action, structure and review cards** (Needs attention, Next 7 days, This week, Project focus, This month) for you. It takes no room in Next and only reads your tasks; every setting decides what this page shows.

[中文](README.md)

![Home](docs/home-wide.png)

## What it does

- **A plugin home page**: an entry called “Home” sits before Settings in the sidebar (bottom bar on phones) and opens straight onto this page.
- **One card shell, one width**: every card on the home page — the overview strip, Needs attention, Next 7 days, the Standard / Simple / Detailed heatmap, This week, Project focus and This month — shares the same card shell and the same column width (820 px on computers, the full content column on phones). The five extra cards take the shape of their own data as big-type cards: a full-width berry alert band over a scrollable list, an ink card (paper in dark mode) with cream bars, 88–108 px hero figures facing their change in large green, full-width folder-coloured blocks (a slender bar with a 2×2 legend on narrow cards) and a solid done-green month. Colour blocks tied to folders use the folder's own colour where it has one — presets follow the theme and dark mode, custom `#rrggbb` stays as it is — falling back to the semantic tones or three steps of the done green otherwise; solid blocks are mixed from the theme's tones and text colour, so light and dark are negatives of each other.
- **Overview strip**: overdue, to do today, done today and today's total, with today's completion rate. Three styles: Blocks (default), Quad, Columns; a Simple switch keeps just the four numbers.
- **Completion heatmap** in three styles:
  - **Standard**: the familiar card — months, weekday gutter, totals and legend all inside it.
  - **Simple**: the grid only, without months, note or legend.
  - **Detailed (default)**: a card too — a reading head (how many done, on how many days, the best streak) over the grid, with the year switch on its right. On a computer the cells cap at 12 px and the column lines up with the headline; on a phone it becomes a calendar of months by rows and days by columns, with larger squares and no sideways scrolling. Today wears a hairline ring; hover or tap a square for that day's count.
  - All three share two layouts — **rolling year** (default, the last 12 months) and **calendar year** (Jan 1 to Dec 31, past years switchable) — and six palettes: Pine (default), Amber, Lake, Iris, Rose, Graphite.
- **More cards** (on by default, each switchable):
  - **Needs attention**: a full-width berry band at the top holds the title and total over three large counts — overdue, due today and blocked. Below sits every item in 48 px rows (four show at once, a slender scroll rail with a moving thumb marks the scroll, the footer says “scroll for all”, and scrolling to the end reaches every item): a 4 px urgency tick (berry for overdue, tangerine for due today, violet for blocked), the title with the folder's colour dot and name, and the due text on the right; tap a row to open the task, nothing is ticked off here.
  - **Next 7 days**: the whole card inverts to ink (and turns back into a paper card in dark mode), with the total at the top right. Seven columns show each day's due count from tomorrow: the figure on top, a 26 px cream bar up to 104 px tall, weekday and date below; the busiest day takes a brighter figure and a solid bar, and a day with nothing due keeps a 3 px dash. The footer reads “By due date · after today” and names the busiest day.
  - **This week**: a 108 px hero figure faces the change against the same point last week (“vs. last week +50%” in large emerald; berry when down), with the comparison on the line below. Under that, seven day tiles 68 px tall run Monday to Sunday — today is the solid done-green tile, days gone by wear the quiet wash, and future days are outlined with a dash. Early in the week it compares with the same point last week only, so a short week is not made to look like a drop.
  - **Project focus**: where the last 30 days of completions (today included) went — rolled up to the top-level folder, so a subfolder counts toward its root. Under an 88 px total sits a full-width strip of 88 px blocks sized by share, printing each percentage, folder name and count. A folder with a colour of its own (a preset that follows the theme, or `#rrggbb`) uses it; folders without one take three steps of the done green, busiest deepest, while the rest merge into Other and completions without a folder sit with it in neutral grey. On narrow cards (phone and tablet widths) the strip becomes a slender bar with a 2×2 legend under it that keeps every dot, name, count and share. History follows the folder a task is in now.
  - **This month**: a solid done-green card (light mint with dark text in dark mode), “vs. last month +86%” at the top right, then the 96 px total and last month's comparison; three hairline-divided statistics hold active days, the daily average (done ÷ active days, to one decimal) and the busiest day (the earliest when tied).
- **Follows the theme**: light and dark adapt by themselves and the ink card and solid blocks are negatives of each other; it stays readable on the glass theme too. Chinese and English; layouts for phones and computers.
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

Currently **v1.8.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
npm run docs           # re-shoot docs/ screenshots from the built pages
```

Source lives in `src/`, styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts`, `src/insight-text.ts` and `src/settings-text.ts`. The plain-text introduction shown in NextTodo's plugin details lives in `intro/`; `scripts/pack-intro.mjs` swaps it into the package at build time. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
