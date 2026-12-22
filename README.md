# Earth Under Siege workshop

A fan tool for Earth Under Siege (Dark Horizon Games), at https://eus.skirmishgames.app

- Rules: searchable A to Z, with the FAQ and errata beside each entry
- Missions: index of the official missions and Special Ops
- Maker: build maps from the game's tiles and tokens, write missions and campaigns, print them or export them as a file

Art and rules wording are used with permission from Dark Horizon Games. The Rajdhani typeface is by Indian Type Foundry (SIL Open Font License).

Made by [Ivan](https://boardgamegeek.com/profile/slyfoxbgg). Contact: skirmishgames.app@gmail.com

## Run it locally

```
python3 -m http.server 8123
node test/smoke.js      # needs Playwright
node tools/stamp.js     # before each commit
```

No build step and no server code. Visitors' missions are saved in their own browser.

## Files

- `js/data/` game data: tiles, tokens, rules, official missions, published fan missions (`originals.js`)
- `assets/` tile and token art, official setup maps, font
