# Earth Under Siege Workshop

A fan tool for Earth Under Siege (Dark Horizon Games), at https://eus.skirmishgames.app

- Learn: nine short interactive lessons and a playable training mission (lessons in `js/learn.js`, board, dice and Enemy rules in `js/learnsim.js`, art in `assets/learn/`)
- Rules: searchable, listed by section or A to Z, with the FAQ and errata beside each entry
- Missions: index of the official missions and Special Ops
- Maker: build maps from the game's tiles and tokens, write missions and campaigns, print them or export them as a file. Enemies are picked from their cards
- Fan Made: missions and campaigns by other players, with a form to send yours in
- Home: box art and a tile for each section (`js/home.js`, art in `assets/home/`)
- Enemies: every enemy card and dashboard, with the official missions that use each one (`js/enemyview.js`)
- Operatives: a card for each Operative with its own page, plus the team building notes (`js/data/operatives.js`, art in `assets/operatives/`)
- Icons: the icon legend (rows in `js/data/icons.js`, art in `assets/icons/`)
- Resources: the AEGISCOM campaign tracker, how-to videos and the BoardGameGeek page (the list is `LINKS` in `js/app.js`)
- Guide: how to use the maker and how to design missions and campaigns

Art and rules wording are used with permission from Dark Horizon Games. The Rajdhani typeface is by Indian Type Foundry (SIL Open Font License).

Made by [Ivan](https://boardgamegeek.com/profile/slyfoxbgg). Contact: skirmishgames.app@gmail.com

## Run it locally

```
python3 -m http.server 8123
node test/smoke.js      # needs Playwright
node tools/stamp.js     # before each commit
```

No build step and no server code. Visitors' missions are saved in their own browser.

## Publishing a fan submission

Submissions arrive by email as a `submission-title.eus.json` file.

```
node tools/add-submission.js submission-title.eus.json --dry     # check it first
node tools/add-submission.js submission-title.eus.json           # publishes it and builds its PDF (needs Playwright)
node tools/make-pdf.js title-slug                                # rebuild a PDF, for example after a version change
node tools/add-submission.js --feedback title-slug              # one playtest report
```

Commit and push to put it live. `--list` shows the entries and `--remove <id>` takes one down. Three reports mark an entry as playtested.

## Files

- `js/data/` game data: tiles, tokens, rules, official missions
- `community/` published fan work: `index.json` plus one `.eus.json` file per entry
- `assets/` tile and token art, official setup maps, font
- `assets/enemies/` enemy cards (both sides) and Overlord dashboards (Nemesis ones have a second `-lv` side), listed in `js/data/enemies.js`
