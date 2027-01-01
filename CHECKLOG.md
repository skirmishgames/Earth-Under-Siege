# Check log

Things to verify against the physical game. Report corrections to skirmishgames.app@gmail.com.

## Data

- Card errata (rules entry "Card errata (FAQ 2.5)"): the new card text was read from card images in the FAQ. Check it card by card.
- Rules wording was transcribed from the PDFs and not proofread line by line. Typos printed in the books are kept, for example "Crisis of Conscious" (Mission 6a).
- Mission 12a debriefing: "long-shot" breaks across a line in the book and may be "longshot".
- Mission 6b map: the red room between tiles F1 and I3 shows no tile ID, so none is listed.
- Spec Op 24: FAQ 2.5 prints its erratum under the title "Spec Op 24: Death Walking (p. 79)". The map is The Depths of Horror, so it sits on that mission.
- Spec Ops 17, 19 to 26 and 29 appear in two books. Both versions are listed, one for core figures and one for expansion figures.
- Core Spec Op rewards shown only as icons in the book (Bag Upgrades, action tokens) are written out in words.
- Spec Op 6 prints "(f the HQ level is III+" and marks no objective as mandatory. Both are kept as printed.

## Learn to Play

- Die faces: the rulebook does not list them. The site uses white 0, 0, 1, 1, 1, 2 and red 1, 1, 1, 2, 2, 3, as posted by a player on BoardGameGeek (thread 3111421). Check them against the real dice. They are in `FACES` in `js/learnsim.js`.
- The black Focus die is described but not rolled, because its faces are not in the books either.
- Billy's skills, his rifle and Make it Count were read from the pictures on rulebook pages 6 and 13. His two starting Focus tokens (Attack and Stealth) are a guess for training.
- The training mission leaves out Threat cards, Spawn Events, Valor tokens, gear, Injury tokens and the Overwatch effect on Escalation space 7. Its Elite Patrols always spawn a Headhunter.
- If a unit was spawned but unaware when the alarm goes off, the engine flips its Basic Blip to a Patrol first and then sends it to the Deploy Pool. The rulebook does not spell out that order.
- No campaign spoilers in Learn: no Overlords, no expansion art, no mission text and no links to the Missions or Enemies pages. The smoke test checks this.

## Maker

- Token supply limits come from the component manifest. Two-sided tokens share one count.
- Walls and open corridor ends on each tile were read from the tile art. They drive the "cannot be reached" and "corridor runs off the map" warnings. Report any tile that warns wrongly.
- Token sizes on the map are approximate.
