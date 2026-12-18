# Booker Blitz Marketplace

Community themes (`.bbtheme`), databases (`.bbdb`), match types (`.bbmatch`), segment templates (`.bbsegment`), segment lines (`.bblines`) and arena packs (`.bbarenas`) for [Booker Blitz](https://bookerblitz.com), plus the DataStudio installers published as GitHub Releases.

The tooling in this repo is MIT. Each submission is CC BY 4.0. You confirm you have the right to share it.

## Install a theme, database, or arena pack

1. Open [bookerblitz.com/resources](https://bookerblitz.com/resources) and download a file.
2. Themes: in the game, Settings → Theme → Import, and pick the `.bbtheme`.
3. Databases: in DataStudio, Import, and pick the `.bbdb`. Portraits and logos are not inside the file. The resource README names the image host.
4. Arena packs: in the game, Settings → Data → Arenas Pack, or New Game → Arenas → Load, and pick the `.bbarenas`. Arena images are not inside the file. The resource README names where they live.

## Submit

Copy the `_template` folder of the kind you are submitting (`themes`, `databases`, `matches`, `segments`, `lines` or `arenas`) to `<kind>/<your-slug>`. Open a pull request with the matching template.

A resource folder contains:

- `<slug>.bbtheme`, `<slug>.bbdb`, `<slug>.bbmatch`, `<slug>.bbsegment`, `<slug>.bblines` or `<slug>.bbarenas`
- `README.md` (what it is, and where database and arena images live)
- `preview.png`, `preview.jpg`, or `preview.webp`
- `meta.json` with `title`, `author`, `version`, `releaseDate`, `updateDate`, `official`, `legacy`, `featured`, `tags`, `gameVersion`, and `license`; databases and arena packs with a separate image set also need `imagePackTitle`

Automated checks reject a pull request that is missing a title, README, or preview image, that fails the schema, or that edits more than its own folder. Merging to `main` rebuilds `manifest.json`.

## DataStudio

Installers are uploaded by hand. See `RELEASING.md`. Tag pattern: `datastudio-vX.Y.Z`. The manifest picks the newest tag and matches `.exe`, `.dmg`, and `.AppImage` by extension.
