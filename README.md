# plugin-upgrades

Unit upgrades as a [civ-clone](https://github.com/civ-clone) plugin, ticked in New Game's Rules section with any rules,
and Leonardo's Workshop, which comes with it.

- A unit with moves left can be upgraded to the newer unit of its kind, once its player can build it, for gold. It can
  be upgraded on any tile its player's borders hold or, in a game without borders, in or beside one of its player's
  cities. It keeps its veteran status and its damage, and its turn ends.
- An upgrade keeps the unit's role, which is what it is for, read from its attack and defence: a foot defender
  (defence at least its attack) becomes a newer foot defender, a mounted attacker a newer mounted attacker, a siege unit
  a newer siege unit, and a ship a newer ship that does the same work. A unit with no newer unit in its role, such as
  the Swordman, isn't upgraded. It goes to the furthest step along its path that its player can build and that isn't
  obsolete for them yet.
- The price is shaped as Civilization V's: so much for each shield between the two units' costs, with a term on the new
  unit's own cost, raised to a power and rounded to 5, `(0.15d + 0.5t)^1.45` for a difference of d shields and a new
  unit of t. Each upgrade costs 0.40 to 0.64 of buying the new unit outright in a city that has started on it but
  has none of its shields yet (r²/20 + 2r for r shields, as Civ1 and Civ2 price it before doubling an empty box), 0.50
  at the median: Warrior to Spearman 35 gold, Musketman to Rifleman 50, Knight to Tank 260. One that passes over steps
  costs less than taking them one at a time: Warrior to Mechanized Infantry is 145, against 270 for its four steps.
- In the Civ1 sets a unit can be upgraded for gold as soon as its player can build the newer unit. In the Civ2 sets,
  whose own table says what a unit becomes, only once the unit is obsolete for its player.
- Computer players upgrade their units in their cities at the end of each turn, strongest defender first, with what
  their cities' purchases left: at most two a turn, and only while their treasury holds the price and their spending
  reserve more (30 gold and 10 a city, which those purchases keep too).
- Leonardo's Workshop: 400 shields, after Invention, obsolete once anyone has the Automobile. When it's built or taken,
  and each time its owner gains an advance, every one of their units that can be upgraded is upgraded for nothing, and
  loses its veteran status, as civ-clone's Civ2 sets have always had it. As Civ2's, it takes only a unit that is
  obsolete for its owner, one upgrade at a time, and never to a type that is obsolete for them too: in the Civ1 sets a
  Warrior is left alone at Bronze Working, and becomes a Musketman at Gunpowder, which makes the Spearman obsolete as
  well. It takes the first such step along the path, never the furthest. It is Civ2's own Wonder: civ-clone's Civ2
  sets take it from this plugin, so a Civ2 game is as it was, and in any other set it comes with the add-on.

The paths, by set:

- **Civ1:** Warrior → Spearman → Musketman → Rifleman → Mechanised Infantry; Horseman → Knight → Tank, and Chariot →
  Knight; Catapult → Cannon → Artillery; Trireme → Sail → Transport; Ironclad → Cruiser.
- **Civ2:** its own table (`@civ-clone/civ2-unit`'s `UpgradeTarget` rules). A foot defender weaker than the
  Musketeers skips to them once Gunpowder is known, so the Civilopedia gives those two units each may become.

## Packages

| Package                               | What it is                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `@civ-clone/base-unit-action-upgrade` | The Upgrade action, and the rules that price it, say where it can be bought and buy it.        |
| `@civ-clone/base-leonardos-workshop`  | Leonardo's Workshop's rules, placed among a set's own as the set asks.                         |
| `@civ-clone/leonardos-workshop`       | Leonardo's Workshop in a game: a core plugin of the Civ2 sets, and a part of the add-on.       |
| `@civ-clone/upgrades`                 | The add-on: what an upgrade costs, where it can be bought, and the computer players' AI.       |
| `@civ-clone/upgrades-civ1`            | Civ1's paths, in a game with the add-on and Civ1's units.                                      |
| `@civ-clone/upgrades-civ2`            | What Civ2's units upgrade to, for the Civilopedia, in a game with the add-on and Civ2's units. |
| `@civ-clone/ui-upgrades`              | What the renderer shows of it: the Upgrade order (U) with its price, the window asking before  |
|                                       | paying, Leonardo's Workshop's picture and the Civilopedia's page.                              |

Leonardo's Workshop's picture (`packages/ui-upgrades/art/wonders/leonardosworkshop.png`) is drawn by
`packages/ui-upgrades/tools/leonardosworkshop.py`, from nothing, and is this repository's, under its licence.

## Not yet

- **Leonardo's Workshop and a city given in a treaty:** Civilization II upgrades the new owner's units when a city
  with the Wonder changes hands by treaty (`network_parley`). No city changes hands by treaty in civ-clone yet.

## Playing it in web-renderer

```
node integration/run.js <web-renderer checkout>
```

This copies `packages/*` into the checkout's `node_modules/@civ-clone/`, regenerates its plugin list, and plays games
with the add-on ticked and unticked, in every set it's offered for, saving and loading them.

It changes the checkout it's given, so give it a worktree or a clone of its own. Never point it at a checkout other
work shares, such as `~/Code/civ-clone/web-renderer`.
