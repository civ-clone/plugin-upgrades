# plugin-upgrades

Unit upgrades as a [civ-clone](https://github.com/civ-clone) plugin, ticked in New Game's Rules section with any rules,
and Leonardo's Workshop, which comes with it.

- A unit with moves left can be upgraded to the newer unit of its kind, once its player can build it, for gold. It can
  be upgraded on any tile its player's borders hold or, in a game without borders, in or beside one of its player's
  cities. It keeps its veteran status and its damage, and its turn ends.
- An upgrade keeps the unit's role: a foot soldier becomes a newer foot soldier, a mounted unit a newer mounted unit. A
  unit with no newer unit of its own kind isn't upgraded. Where the next step is obsolete, it goes on to the one after;
  where its player can't build the next step yet, it waits.
- The price is shaped as Civilization V's: a base, and so much for each shield between the two units' costs, rounded to
  5 (`80 + 3 × (difference in shields)`). A typical upgrade costs about half as much as buying the new unit outright
  in a city that has put nothing towards it.
- Computer players upgrade their units in their cities as each turn starts, strongest defender first: at most two a
  turn, and only while their treasury holds the price and 25 gold more.
- Leonardo's Workshop: 400 shields, after Invention, obsolete once anyone has the Automobile. When it's built or taken,
  and each time its owner gains an advance, every one of their units that can be upgraded is upgraded for nothing, and
  loses its veteran status, as civ-clone's Civ2 sets have always had it. It is Civ2's own Wonder: civ-clone's Civ2
  sets take it from this plugin, so a Civ2 game is as it was, and in any other set it comes with the add-on.

The paths, by set:

- **Civ1:** Warrior → Spearman → Musketman → Rifleman → Mechanised Infantry, and Swordman → Musketman; Horseman →
  Knight → Tank, and Chariot → Knight; Catapult → Cannon → Artillery; Trireme → Sail → Transport; Ironclad → Cruiser.
- **Civ2:** its own table (`@civ-clone/civ2-unit`'s `UpgradeTarget` rules).

## Packages

| Package                               | What it is                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `@civ-clone/base-unit-action-upgrade` | The Upgrade action, and the rules that price it, say where it can be bought and buy it.       |
| `@civ-clone/base-leonardos-workshop`  | Leonardo's Workshop's rules, placed among a set's own as the set asks.                        |
| `@civ-clone/leonardos-workshop`       | Leonardo's Workshop in a game: a core plugin of the Civ2 sets, and a part of the add-on.      |
| `@civ-clone/upgrades`                 | The add-on: what an upgrade costs, where it can be bought, and the computer players' AI.      |
| `@civ-clone/upgrades-civ1`            | Civ1's paths, in a game with the add-on and Civ1's units.                                     |
| `@civ-clone/ui-upgrades`              | What the renderer shows of it: the Upgrade order (U) with its price, the window asking before |
|                                       | paying, Leonardo's Workshop's picture and the Civilopedia's page.                             |

Leonardo's Workshop's picture (`packages/ui-upgrades/art/wonders/leonardosworkshop.png`) is drawn by
`packages/ui-upgrades/tools/leonardosworkshop.py`, from nothing, and is this repository's, under its licence.

## Playing it in web-renderer

```
node integration/run.js <web-renderer checkout>
```

This copies `packages/*` into the checkout's `node_modules/@civ-clone/`, regenerates its plugin list, and plays games
with the add-on ticked and unticked, in every set it's offered for, saving and loading them.
