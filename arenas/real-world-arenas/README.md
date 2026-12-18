# Real World Arenas Pack

200 real-world wrestling venues for Booker Blitz, from the Melbourne Cricket Ground (100,000) down to Shin-Kiba 1st RING (500). Every entry has its real name, city, country, capacity, and a rental cost taken from the source list. Setup fee and monthly upkeep are derived from the rental cost the same way the game derives them.

This is an arena pack (`.bbarenas`), not a database. It contains venues only: no wrestlers, promotions, or contracts, so loading it never touches a roster.

## Contents

| Region | Venues |
| --- | --- |
| United States | 100 |
| United Kingdom | 25 |
| Continental Europe | 25 |
| Japan | 20 |
| Mexico, Central & South America | 15 |
| Australia | 15 |
| **Total** | **200** |

The US list runs from Madison Square Garden, Crypto.com Arena, and AT&T Stadium down through the classic indie rooms: 2300 Arena, Hammerstein Ballroom, and the Elks Lodge in Queens. Europe covers Wembley-scale buildings down to wXw's Turbinenhalle in Oberhausen and OTT's National Stadium in Dublin. Japan is the full puroresu circuit, Tokyo Dome to Shinjuku FACE.

## How to use it

- **In the game:** Settings → Data → Arenas Pack, and pick `real-world-arenas.bbarenas`. Import asks merge or replace, so you can add these venues to the bundled arenas rather than wiping them. New games then seed from the pack.
- **Or at new game:** New Game → Arenas → Load, pick the same file, and edit the draft list before you start.

## Images

**No images are inside the `.bbarenas` or this folder, and no arena photographs are hosted by this pack.** Each arena's `image` field is just a filename (for example `madison-square-garden.jpg`). The game looks for that file in your datapack images folder under `arenas/`, and shows the built-in placeholder arena picture when a file is missing.

Real venue photos were checked while building this pack, but they are not bundled: they carry their photographers' copyright and show trademarked signage, so the marketplace rules keep them out of git. If you want photos, drop your own copies named after the `image` filenames into your `arenas/` images folder. The preview image in this folder is original art made for the pack.

## Notes

- Arthur Ashe Stadium is listed at 14,000: its 23,700 tennis capacity is normally tarped down to roughly 10k-14k for wrestling.
- Cities for the smaller halls were verified individually (Daily's Place in Jacksonville, Tsongas Center in Lowell, Eagles Ballroom in Milwaukee, Casa Loma Ballroom in St. Louis, The Odeon in Cleveland, and the rest of the indie rooms).
- Venue names are used descriptively. No real promotion logos or trademarked artwork are included.
