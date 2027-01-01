import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import BuyUpgrade from '../Rules/BuyUpgrade';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
type UnitType = typeof Unit;
/** What the rules here read. */
export type PaidUpgradesGame = Pick<
  Game,
  'playerTreasuries' | 'rules' | 'transports'
>;
/**
 * What `unit` can be upgraded to for gold now, with the price: the `UpgradeTarget` rules' answer, if it's another type
 *  and the `UpgradeCost` rules price it. `null` otherwise.
 */
export declare const paidUpgradeOf: (
  game: Pick<Game, 'rules'>,
  unit: Unit
) => {
  Target: UnitType;
  cost: number;
} | null;
/** For rules where a unit has more than one type to choose from, all offered in one action. */
export interface UpgradeChoices {
  /** Every type a unit may ever be upgraded to, in the order they're offered. */
  Targets: readonly UnitType[];
  /** Whether `unit` can become `Target` now, whatever that costs. */
  canBecome: (unit: Unit, Target: UnitType) => boolean;
}
/**
 * Upgrading a unit for gold: the action on offer, what paying for it does, and that it ends the unit's turn, with ids
 *  that start with `prefix`. What a unit becomes, what that costs and where it can be done are the rule set's or
 *  add-on's own `UpgradeTarget`, `UpgradeCost` and `CanUpgradeHere` rules, and so is announcing it
 *  (`registerUpgradedEmit`).
 *
 * With `choices`, the action has all of those that are open to the unit (`UpgradeUnit#choices`), and one of them is for
 *  when none is chosen: the `UpgradeTarget` rules' answer, or the first should that be none of them.
 */
export declare const paidUpgradeRules: (
  prefix: string,
  game: PaidUpgradesGame,
  choices?: UpgradeChoices
) => (BuyUpgrade | UnitActionRule | Upgraded)[];
export default paidUpgradeRules;
