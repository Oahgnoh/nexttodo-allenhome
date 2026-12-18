# Home

A **home page** of its own for NextTodo: one page that lays out the **overview strip**, the **completion heatmap** and a few **action, structure and review cards** (Needs attention, Next 7 days, This week, Project focus, This month) for you. It takes no room in Next and only reads your tasks; every setting decides what this page shows.

[中文](README.md)

![Home](docs/home-wide.png)

## What it does

- **A plugin home page**: an entry called “Home” sits before Settings in the sidebar (bottom bar on phones) and opens straight onto this page.
- **One card shell, one width**: every card on the home page — the overview strip, Needs attention, Next 7 days, the Standard / Simple / Detailed heatmap, This week, Project focus and This month — shares the same card shell, the same column width (820 px on computers, the full content column on phones) and the same type and spacing scale (eyebrow with the 7 px primary mark, 28 → 32 px data chip, 48 → 58 px hero figure and unit, 12 → 13 px sub line, 11 → 12 px bare footer); new cards follow the same rule.
- **Overview strip**: overdue, to do today, done today and today's total, with today's completion rate. Three styles: Blocks (default), Quad, Columns; a Simple switch keeps just the four numbers.
- **Completion heatmap** in three styles:
  - **Standard**: the familiar card — months, weekday gutter, totals and legend all inside it.
  - **Simple**: the grid only, without months, note or legend.
  - **Detailed (default)**: a card too — a reading head (how many done, on how many days, the best streak) over the grid, with the year switch on its right. On a computer the cells cap at 12 px and the column lines up with the headline; on a phone it becomes a calendar of months by rows and days by columns, with larger squares and no sideways scrolling. Today wears a hairline ring; hover or tap a square for that day's count.
  - All three share two layouts — **rolling year** (default, the last 12 months) and **calendar year** (Jan 1 to Dec 31, past years switchable) — and six palettes: Pine (default), Amber, Lake, Iris, Rose, Graphite.
- **More cards** (on by default, each switchable):
  - **Needs attention**: what is most overdue, due today or blocked by a prerequisite — up to five items (three on a phone, with a note of how many are left out). Berry red for overdue, tangerine for due today, violet for blocked; tap a row to open the task, nothing is ticked off here.
  - **Next 7 days**: how many are due each day from tomorrow, in seven columns that line up with This week's day tiles. Each day holds a quiet track; the violet bar fills up from its base and scales to the busiest day, whose track and bar take an extra emphasis; a day with nothing due keeps its empty track, no bar. The busiest day is named in the footer.
  - **This week**: done so far this week (the hero figure shares the detailed heatmap's scale), the change against the same point last week (up in emerald, down in berry red), and seven day tiles from Monday to Sunday — only days gone by are filled, today is ringed inside its tile in the primary colour without changing the tile's size, and future days stay blank. Early in the week it compares with the same point last week only, so a short week is not made to look like a drop.
  - **Project focus**: where the last 30 days of completions (today included) went — rolled up to the top-level folder, so a subfolder counts toward its root. The three busiest folders take three steps of the done green, busiest deepest, and the rest merge into Other in a neutral wash; one proportion strip sits above a ranked list of name, count and share. Completions without a folder fall under No folder; history follows the folder a task is in now.
  - **This month**: done from the 1st to today (the hero figure shares the detailed heatmap's scale), active days, the busiest day (the earliest when tied) and the change against the same point last month (the 1st through the same day; up in emerald, down in berry red), with two quiet stat tiles below.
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
- **How the more cards count**: Needs attention and Next 7 days look only at open tasks (ready or waiting on a prerequisite). Next 7 days starts tomorrow and does not include today; it uses the current due date (a due date generated only after a prerequisite is done is not counted). This week starts on Monday and compares with the same weekday point last week, by local calendar day. Project focus counts completions by the same rule over the last 30 days (today included), rolls subfolders into their top-level folder and follows the folder a task is in now. This month uses the local calendar and compares with the 1st through the same day of last month (the month's last day when shorter).
- **Not inside Next**: the plugin only adds its own home page and settings page; it does not touch the list or the top of Next.
- **Permissions**: `read` only, nothing is ever written; display choices live in `nt.storage` and sync across your devices.
- **Compatibility**: API 1.2, works on phones and computers.

## Versions

Currently **v1.6.0**; see [Releases](https://github.com/Oahgnoh/nexttodo-allenhome/releases) for the full history.

## Development

```bash
npm install
npm run build          # type-check and build dist/plugin.zip
npm run check -- --strict
npm run docs           # re-shoot docs/ screenshots from the built pages
```

Source lives in `src/`, styles in `src/styles/`, and the Chinese and English copy in `src/strings.ts`, `src/heat-text.ts`, `src/insight-text.ts` and `src/settings-text.ts`. The plain-text introduction shown in NextTodo's plugin details lives in `intro/`; `scripts/pack-intro.mjs` swaps it into the package at build time. To ship a version, bump `plugin.json` and `package.json` together, tag `vX.Y.Z` with the same name and push — GitHub Actions builds and publishes the Release.
