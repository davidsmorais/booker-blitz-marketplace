# Contributing

Themes, databases, matches, segments, lines and arena packs here are fan-made and unofficial. They are not affiliated with, endorsed by, or licensed by any wrestling promotion, broadcaster, or wrestler.

## Licence

- Repo tooling: MIT (`LICENSE`).
- Your submission: CC BY 4.0 (`license` in `meta.json`). Opening the pull request means you have the right to share the work and to let other people credit and reuse it.

## What to include

One folder, `themes/<slug>/`, `databases/<slug>/`, `matches/<slug>/`, `segments/<slug>/`, `lines/<slug>/` or `arenas/<slug>/`:

| File | Required |
|---|---|
| `<slug>.bbtheme`, `.bbdb`, `.bbmatch`, `.bbsegment`, `.bblines` or `.bbarenas` | Yes. Must match the schema of the same name in `schema/`. |
| `README.md` | Yes. Non-empty. For databases and arena packs, name every image host. |
| `preview.png` / `.jpg` / `.webp` | Yes. One image, 512 KB or smaller. |
| `meta.json` | Yes. Title, author, version, `releaseDate`, `updateDate`, `official`, `legacy`, `featured`, tags, `gameVersion`, `license: "CC-BY-4.0"`. Databases with a separate image set also need `imagePackTitle`. |

`releaseDate` and `updateDate` use `YYYY-MM-DD`. Set `official` to `true` for first-party Dark Magic Studios resources, `legacy` to `true` for older-format resources, and `featured` to `true` for resources highlighted in the marketplace. `imagePackTitle` is the display name of the separate image set linked by `imageSetUrl`.

Databases are a single JSON file. Do not embed images. Size cap is 16 MB. Caps match the game: themes 8 MB, matches 1 MB, segments 8 MB, lines 2 MB, arena packs 8 MB.

Arena packs (`.bbarenas`) are a JSON array of arena objects, the same shape the game exports from New Game → Arenas or DataStudio. Every entry needs a unique `id` and a `name`; the game fills in the rest on import. Do not embed images: the `image` field is a filename that resolves against the player's datapack `arenas/` images folder.

Matches (`.bbmatch`), segments (`.bbsegment`) and lines (`.bblines`) are exports from the game. Export from the Match Type Builder or the Segment Wizard rather than writing them by hand. The schema checks the shape of the file. The game re-checks it on import, and a match type's rules, structure and phases are only fully validated there.

A segment may name `.bblines` files in `lineFiles`. Use the slug of a lines resource plus `.bblines`, for example `solo-the-long-walk.bblines` for `lines/solo-the-long-walk/`. Submit the lines in their own pull request.

## What stays out of the repo

- Real promotion logos and other trademarked art, including on the preview image.
- Anyone else's work you do not have permission to share.

Real wrestlers and promotions may be named in the data. The preview and any file stored in git must be your own art, a plain colour, or something you can licence.

## Takedown

Email bookerblitz@darkmagicstudios.com with the folder path and why it should come down. The maintainer removes the folder and rebuilds the manifest.

## Pull requests

Use the matching pull request template (theme, database, match, segment, lines or arena pack). The check fails, and comments on the PR, when the title, README, or preview is missing, the payload does not match the schema, or the PR touches anything outside that one folder.
