# base-leonardos-workshop

Leonardo's Workshop as rules, as Civilization II has it (OpenCiv2 `civ_leonardo_upgrade`): while its player holds it
and nobody knows Automobile, each of their units with an upgrade becomes it, all at once, one step each. This happens
after each advance they're given, when the Wonder is completed, and for the captor when its city is taken (after the
advance they take from it). An upgrade it makes costs the unit its veteran status.

A library with no `main`. `register(game, options)` adds it to a game: the Wonder a city can build, its cost (400),
its advances (Invention to build it, Automobile, known to anyone, to end it), its rules and the one rule that
announces upgrades. `leonardosWorkshop(game, options)` gives the pieces, for a rule set to register itself.

What a unit becomes is the game's `LeonardosWorkshopTarget` rules' answer, where a rule set registers any (Civ1's
paths take only an obsolete unit, to the first step along its path that isn't obsolete too), and otherwise its
`UpgradeTarget` rules' (base-unit-upgrade), as Civ2's table gives it. The Wonder class is
`@civ-clone/base-wonder-leonardosworkshop`'s, so saves that hold one load unchanged.

`place` puts each rule straight before or after one of a rule set's (core-rule's `Before`, `After`).
`@civ-clone/leonardos-workshop` places them where Civilization II has them.
