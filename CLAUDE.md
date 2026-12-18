# Snomnom Organizer Tool

A stage organizer, ranker and session tool that runs entirely in the browser.

## Where things are

- `next/` is the 4.0 preview. All current work happens here. It is published at `/next/` on GitHub Pages.
- `index.html` at the root is 3.x, a single-file app. It is on hold, so leave it alone unless asked.
- `versions/` holds old releases. Don't edit them.
- `relay/worker.js` is the relay that Fetch goes through.
- `tools/stamp.py` is the build step (see below).

### Inside next/

- `index.html` loads every `css/` and `js/` file. Its top comment, "SHARED PARTS — INDEX", lists the shared popups, dropdowns, text boxes and buttons. Read it before building any UI.
- `js/app.js` is the main app. It is very large and minified onto long lines, so search it with grep instead of reading it whole.
- `themes/` has one file per theme (name, icon, groups, colours, its own styles). Add or edit a theme there only; the build step joins them into `css/themes.css` and `js/themes.js`.
- `js/theme-kit.js` answers questions about themes and runs before the first paint.
- `js/gallery.js` is the theme list in Settings and the gallery (`#thmpop`); `js/theme-maker.js` makes, shares and adds themes. `js/theme-counts.js` shows and sends the view and favorite counts, which the relay keeps in its database (`/themes`). All use `css/gallery.css`. A theme file saved from the maker can be put in `themes/` as it is.
- `js/core.js`, `js/card.js`, `js/timer.js`, `js/goals.js`, `js/playlist.js` and the others are each one feature area.
- `js/settings-cards.js` and `css/settings-cards.css` are the Columns, Categories, Region priority What Scan and Fetch read, and Date and time cards in Settings > General. They also hold the shared parts other cards use: a stage drawn like a table row (`_mrwHtml`), the picture or list switch (`_vwSeg`, `_vwBox`) and the short table (`.mtl`). `_ordDrag` there is the shared drag for things in one line, with the table's own drag timing.
- `js/settings-keys.js` and `css/settings-keys.css` are Settings > Shortcuts: the keyboard, the touch gestures and What clicks do.
- `js/settings-more.js` and `css/settings-more.css` lay out Settings > Appearance, Data and Behavior: the live row (`_lkDraw`), the bar and drawers (`_dtDrw`), where copies go (`_dfMap`), and the small picture on top of each Behavior group (`_VZ`, made from the app's own parts; still until a switch changes, with the shared picture or list switch for the whole tab). Those switches are listed in `_buildBhvTab` in app.js, in their groups. The Online switches are in Data, beside what they save (`_onHtml`).
- `js/strips.js` and `css/strips.css` are the small live pictures outside Settings: the Workspace tiles (`_WS_PIC`), the Goals target bars, the score strip on bookmarks and the day strip in the Log. They only change when the table or a target does.
- `js/file.js` and `css/file.css` are the File screen (`#filepop`): the Excel template, Match (columns and single cells such as your details, as a list or on the sheet through the shared switch, key `xf`), the preview and export, with the JSON, TSV, PNG, PDF, Import and Present buttons along the bottom. `js/xlsx-fill.js` fills the .xlsx, and rewrites only the sheet and its table. The template (`xl_tpl`, through `_dfKv`) and what you type there (`_snm_me`: your details and own text, only while Remember is on) stay out of the data file, Drive and Backup, so don't give them a `snomnom_` name.
- `js/xlsx.js` is the one spreadsheet reader (`_xl`: .xlsx and .csv, and the list of column names the app knows), shared by the File screen and the spreadsheet import. It and its users are not loaded with the page: `_xlLoad("fill")` or `_xlLoad("read")` in `js/core.js` loads them on first use, from the `<template id=..-src>` tags in `index.html` that the build step versions. Add a column wording to that one list, not to its users.
- `js/xlsx-read.js` finds the layout of a stage list in a spreadsheet (column names, groups, rows that are not stages) and remembers column choices per layout in `_snm_imp` (browser only). `js/import.js` is the Sheet card (`#imppop`), opened with `_impOpen` by the paste box's spreadsheet button or with a file dropped on the box. It is the same kind of card as Scan and Recall and shares their frame (`css/base.css`) and drop area (`css/scan.css`); the lines inside are the File screen's (`css/file.css`). Stages go in through `_stImport` and `_stAddRows` in app.js, the same add step a paste uses; groups become folders only while Folders is on, and undo takes away folders an import made (`_fdSnapFix` in `js/folders.js`). An import that starts a session of its own (the table is empty or not saving to a bookmark) is kept as a bookmark named after the file. `tools/import-check/` has the checks: `layouts.py` makes the sample files, `check.js` reads them, `flow.js` runs the whole import in the page.
- `js/den.js` and `css/den.css` are the den and its visitor on the page. They are not loaded with the page: `_denLoad()` in `js/core.js` loads them on first use, and shortly after the page for anyone who has used it. `#den-src` in `index.html` names both files, so the build step versions them. The den keeps its own style and emoji. Clothes are drawn there (`_WR_HAT`, `_WR_ON`, `_WR_PIN`) and `_WR_FIT` places them on each look; an item's emoji is its saved name, so don't change it.
- `js/show.js` and `css/show.css` are the optional opening briefing and ending playback (full-screen layer `#shov`). They hook in at:
  - the score celebration in app.js, through `_shEndHook("sc")`
  - the checkmark bar, through `_shCkTick`
  - the Goals panel, where `_golHtml` appends `_shGolHtml()`
  - card.js, which exports `window._spdStats`

### Tags

- Family colours (Rank, Score, Region and so on) are written once, as `--fam-*` at the top of `next/css/main.css`. Scripts read them with `_famC(key)`. A tag is `.tca-tag` with `_tagVars(colour)`; its fill, border and text follow the Accent style.
- After changing tags, run `node tools/tag-check/check.js` (8 themes) or `node tools/tag-check/check.js all`.

## Build and publish

After any change in `next/`:

1. Run `python3 tools/stamp.py next`. It adds `?v=` hashes to the css and js links in `index.html` and refills `sw.js`. Skip it and people get stale cached files.
2. Commit, then push to `main`. Pages serves from there.

## Conventions

- Reuse the shared components and helpers. Don't make a new popup, card, tag or button style when one exists. The extended-row card parts (`.spk-*`), tag helpers (`_grTagHtml`, `_plTagHtml`) and `_sRow` toggle rows are the usual building blocks.
- Tags, icons and colours use their family's own colour from the app's code. The genre mix is the only exception.
- Any new setting is off by default.
- No emoji, in the UI or in text.
- Don't show the same information twice on one screen.
- Keep anything that contacts other websites gentle: one request at a time, use the cache, no retry loops.
- In CSS, never put a part match on a class or style (`[class*=..]`, `[style*=..]`) before a space or `>`, and never change a cursor, pointer or other inherited rule on the page root for a moment: either one restyles every row of the table. Name whole classes instead.
- Table rows are kept between redraws (`_rowReuse` in app.js). A script that changes a row for a moment (a slide, a flash) wraps it in `_rowHush`, and one that writes column widths after drawing uses `_rowQuiet`, or every row is built again on the next redraw.
- Public text (changelog, notes, UI) doesn't name specific browsers.

## Commits

- Every commit must be authored as `snommellow <snommellow@users.noreply.github.com>`. Before the first commit of a session, check `git config user.name` and `git config user.email`, and set them if they differ.
- Messages are short and generic, starting with "4.0: ".
- No Co-Authored-By lines, no session links, and no tool or assistant names in commit messages.
- Use normal pushes to `main`. Don't force push unless the owner asks for it.

## Testing

- Use Playwright with Chromium, at desktop width and at phone width (about 390px).
- Check the console for errors.
- Don't point automated tests at the live stage site. Route or mock its requests instead.
