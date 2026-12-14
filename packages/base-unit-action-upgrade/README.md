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

Which type a unit becomes is base-unit-upgrade's `UpgradeTarget` rules, and upgrading it is its `upgradeUnit`.
