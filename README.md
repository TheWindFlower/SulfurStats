# SULFUR Drop Lab (1.1.1)

A self-contained, static reference site for SULFUR 1.1.1 drop data. It answers the
question **“where does this item come from?”** with per-event probabilities, source
assets and formulas.

No build step, no Node runtime, no external fonts, no CDNs, no server-side code.
Everything is plain HTML/CSS/JavaScript plus JSON files and downloadable data.

## What is included

- **Global item autocomplete** over all 1,092 item definitions.
- **Gun Builder** for the 62 live guns: a searchable weapon picker, attachments by
  slot, chamber chisels, rank-gated oils and scrolls, calculated ItemStats, and oils
  grouped by the game's own oil-trait `ItemTag` categories (Damage flat, Damage %,
  RPM, Spread, Recoil, Reload speed, Bullet speed, and the rest). Multi-round guns
  such as Arbiter 2, Dakota, Augusta and Breacher 8 show damage as
  `damage × projectiles × rounds`.
- **Saved Builds** page: save Gun Builder loadouts to browser `localStorage` and
  track collected items with a per-build checklist for the gun, caliber chisel,
  attachments, scroll and oils. No database or account is involved.
- **Item pages** with every traced acquisition channel, separated into:
  - NPC vendors (base, expansion, secret stock; stamp shop purchases);
  - Endless cards (card offer chance, conditional payout chance, combined per-draft
    chance for 2/3/4 choices);
  - enemy kills, breakables, bonus loot, bosses, containers/chests;
  - organ drops (per-hit and all-hitbox odds);
  - direct loot tables and every loot pool containing the item.
- **Endless card table** with 43 database entries, 32 drawable cards, weights,
  2/3/4 offer rates, one-time-use flags and expandable payout options.
- **Raw loot-table browser** for all 208 LootTables and 5,165 entries.
- **Vendor pages** for the 12 regular ShopKeeper vendors plus Arthur's stamp shop.
- **Organ data** for 72 units, 601 organ-bearing hitboxes and 42 organ items.
- **Mechanics reference** for kill rolls, bonus loot, type weights, environment
  table mapping, card XP, vendor restock logic and audit findings.
- **Data & Sources** page with the source asset manifest and downloads
  (XLSX, report, CSV/JSON exports plus a ZIP).
- **Global item search** responds to `/` or Ctrl/Cmd+K. Item pages link back to the
  exact table assets and code methods behind their numbers.
- Light soft neo-brutalist theme, responsive layout, keyboard-navigable
  autocomplete, and mobile navigation.
- The home page is a compact data directory (no marketing hero): search is always
  in the header, and the directory cards link straight into each dataset.

## Run locally

From this folder:

```bash
python3 -m http.server 8787 --bind 127.0.0.1
```

Open <http://127.0.0.1:8787/>.

Use an HTTP server. Opening `index.html` directly with `file://` will not work because
the site fetches JSON files.

Any other static server works too, for example:

```bash
npx serve .
```

## Deploy

Upload the **contents of this folder** to any static host. The site uses relative
paths and hash routing, so it works at a domain root or under a subpath.

- **GitHub Pages:** publish this folder; `.nojekyll` is included. Set
  Settings → Pages → Branch/folder to the location that contains `index.html`.
- **Netlify / Cloudflare Pages:** no build command. Publish directory = this folder.
- **S3 + CloudFront / any web server:** make this folder the document root. The
  entry point is `index.html`. No SPA rewrite rule is required because navigation
  lives after `#` (for example `/#/item/weapon-mossman`).
- **Nginx example:**

  ```nginx
  server {
    root /var/www/sulfur-drop-site;
    index index.html;
    location / { try_files $uri $uri/ =404; }
  }
  ```

Hash routes:

```text
#/                   overview
#/items              item index
#/item/<slug>        item detail
#/builder            gun builder
#/builds             saved builds and item checklists
#/cards              Endless cards
#/tables             raw loot-table index
#/table/<name>       one loot table
#/vendors            vendor index
#/vendor/<key>       one vendor (stamp_shop is a special key)
#/organs             organ data
#/organ/<unit>       one organ unit
#/mechanics          mechanics reference
#/data               source manifest and downloads
```

### Hosting notes

- Serve `.json` as `application/json` if your host is unusual; this is the default
  on the common static hosts.
- All data is fetched relative to the site root (`./data/`) and works under a
  subpath.
- The site makes no external network requests.
- Downloadable files live in `downloads/` and are plain static files.

## Folder structure

```text
index.html                 app shell
assets/
  app.js                   hash router, search, views, rendering
  styles.css               soft neo-brutalist theme and responsive layout
  favicon.svg
data/
  meta.json                build and count summary
  search.json              lightweight autocomplete index (1,092 items)
  items.json                item summaries (quality/type/counts/best source)
  items/<slug>.json         one detailed item file per item
  sources.json              source reference catalog + source file manifest
  tables.json               208 tables with every entry and chance
  cards.json                43 card DB entries, 2 static cards, payouts, XP
  vendors.json              12 regular vendors + stamp shop data
  organs.json               72 units, hitboxes and disable drop
  mechanics.json            formulas, weights, environments, audit, quirks
  gunbuilder.json           weapons, attachments, calibers, oils, scrolls and effects
  downloads.json            download manifest
downloads/
  sulfur-1.1.1/            original report/workbook/CSVs/JSON plus new CSVs
  sulfur-1.1.1-data.zip    all of the above in one archive
  ...
```

The site is self-contained for hosting. The extraction/regeneration scripts and
intermediate pickles live in the parent `../.analysis/` folder and are not needed
to run or deploy the static site.

## Data provenance

- Game: **SULFUR 1.1.1**, Unity **6000.3.22f1**, Full build
  (`BuildOption.selectedVersion = Full`).
- Extracted from the installed game's Unity Addressables bundles and managed
  assemblies. Code-derived rules were reconstructed from decompiled
  `PerfectRandom.Sulfur.*` assemblies.
- Key counts: **1,092** item definitions, **208** loot tables, **5,165** weighted
  entries, **32** drawable Endless cards, **12** regular vendors plus Arthur's stamp shop,
  **72** organ units, **601** organ hitboxes, **42** organ items.
- Gun Builder data: **62** live guns with attachment slots, **39** attachments,
  **258** live oils in **18** trait groups, and **53** scrolls.
- The **Data & Sources** page lists every bundle/DLL and short path, and every
  stat on the site carries source chips. Hover or tap a chip for the exact
  asset/class detail.

### Rate definitions

All rates are **per event**, not per hour:

- kill: per qualifying kill, assuming no bonus-loot proc in the baseline rows;
- breakable: per breakable object;
- bonus: per bonus-loot proc, where proc chance is
  `min(diceRollBonus + floor(luck × 0.5), 20) × 5%`;
- boss: per boss loot-table roll;
- container: per specific-table / room-table roll;
- card: per draft, with combined = card offer chance × conditional payout chance;
- vendor: per restock, where stock is cached and rerolls when `GAME_TICK` advances
  (`killsToTick = 10`; forced ticks are possible);
- organ: per non-melee hit on a dead enemy hitbox, once per hitbox.

See **Mechanics** for formulas, type weights, cooldowns, the 6% global scavenge
split, environment mapping and audit notes.

## Source data downloads

The `downloads/` folder has the 1.1.1 workbook, report, targeted CSV/JSON
exports and additional index exports:

- `item_list.csv` — all item metadata plus source counts and best per-event source.
- `item_channels.csv` — every derived channel, including card resource payouts.
- `vendor_stock.csv` — base, all-expansion and secret stock with per-restock odds.
- `vendor_stamp_shop.csv` — stamp shop prices and requirements.
- `card_payouts.csv` — every card payout option with conditional chance.

The ZIP is a snapshot of this folder structure for offline use.

## Regenerating the site data

The extraction/build scripts live in the project's `.analysis/` folder and read
the installed game from `../gamefile/Sulfur_Data`. Python dependencies are
UnityPy, openpyxl and the per-bundle `lz4`/`brotli` codecs (installed with
UnityPy).

```bash
cd ../.analysis
python build_index.py            # items, loot tables, cards, settings, CAB map
python scan_refs.py              # environments, factions, containers
python extract_units.py          # UnitSO data
python extract_item_extra.py     # extra ItemDefinition fields
python extract_core.py           # card database, LootSettings, Endless data
python build_data.py             # consolidated drop dataset + JSON/CSV
python scan_organs.py            # hitmesh organ arrays
python build_organs.py           # organ CSVs/JSON
python extract_vendors.py        # vendor tables + shopkeeper mappings
python build_vendor_data.py      # canonical vendor stock data
python build_site_data.py        # item/channel pages data
python build_site_other.py       # tables, cards, vendors, organs, mechanics
python export_site_downloads.py  # downloadable outputs + manifest
```

The commands are optional for deployment. The checked-in static data under this
folder is already generated. Re-run them after changing extraction logic or
updating to a newer game build, then redeploy the folder. For item gating,
1.1.1 uses `ItemDefinition.AllowedInGame` (unreleased/deprecated/physical-only
and `includedInVersion` checks) instead of the old `includedInEarlyAccess` flag.

## Scope and limits

- This indexes random drops, ShopKeeper/stamp shop stock, Endless cards, organs
  and raw LootTables.
- It does **not** index crafting recipes, quest rewards, starting kits, world
  pickups that are not represented in a LootTable, or player-trade economy.
- It does not convert per-event rates to per-hour/per-run rates, because encounter
  counts, cooldowns, shop access and run length are not modelled.
- Vendor chances assume independent stock rolls from the vendor tables.
- Card rates are initial-pool rates; one-time-use picks and banishes shrink later
  pools.
- Demo/test loot tables and unavailable cards remain in the raw data browser and are
  labelled, but are excluded from full-game derived channels.
- Item display names are the literal `ItemDefinition.displayName` strings, including
  any in-game prefixes (for example, 25 enchantment oils use a leading `!`).

SULFUR and its game data are the property of their respective owners. This is an
independent reference built from a local installation.
