# base-unit-action-upgrade

The `UpgradeUnit` action: a unit's player pays gold for it to become a newer type, where it stands. A library, with no
`main`: installing it changes no game. A rules package or add-on (such as `@civ-clone/upgrades`) offers the action and
registers what it does.

- `UpgradeUnit` (`from`, `to`, `unit`, `target`, `cost`): a client is sent `cost` and `target`. Performing it runs the
  `BuyUpgrade` rules, `(unit, Target, cost, action)`.
- `Rules/UpgradeCost`: `(unit, Target) => gold`; `upgradeCost(unit, Target, ruleRegistry)` gives the first answer, or
  `null`.
- `Rules/CanUpgradeHere`: `(unit, tile) => boolean`; `canUpgradeHere(unit, tile, ruleRegistry)` is true when some rule
  says so and none says not.
- `Rules/BuyUpgrade`: what paying does.
- `lib/paidUpgrades`: `paidUpgradeRules(prefix, game)`, the rules that offer the action, take the gold and end the unit's
  turn, for whoever wants them, with ids that start with `prefix`. The rule set or add-on adds what upgrading costs and
  where it can be done, and calls base-unit-upgrade's `registerUpgradedEmit`, without which no client hears of an upgrade.
  Where a unit has several types to choose from, `choices` says which, and the action has them all
  (`UpgradeUnit#choices`): `perform` takes the one chosen. A client that sends a choice by name has to be told
  which there are: civ.one's reads them from the action's `targets` (`AdditionalData`).
- `Strategies/UpgradeUnits`: computer players paying for upgrades, as freely as the policy it is given says. Register it after
  simple-ai-client's `SpendTreasury`, so that cities' purchases come first.

Which type a unit becomes is base-unit-upgrade's `UpgradeTarget` rules, and upgrading it is its `upgradeUnit`.
