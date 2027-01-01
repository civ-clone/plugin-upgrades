import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A type the unit could become, and its price. */
export interface UpgradeChoice {
  target: typeof Unit;
  cost: number;
}
/**
 * A unit's player pays `cost()` gold for it to become a `target()`, where it stands. What paying does is up to the
 *  `BuyUpgrade` rules: an add-on's spends the gold and upgrades the unit, and says what the unit keeps. A client is sent
 *  `cost` and `target`, so it can say what the upgrade costs and what the unit becomes.
 *
 * Where the unit has several types to choose from, `choices()` has them all, which a client is sent too, and
 *  `perform` takes the one chosen: the type, or its name. `target()` is what it becomes when none is.
 */
export declare class UpgradeUnit extends Action {
  private _choices;
  private _cost;
  private _target;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    target: typeof Unit,
    cost: number,
    ruleRegistry?: RuleRegistry,
    choices?: readonly UpgradeChoice[]
  );
  choices(): readonly UpgradeChoice[];
  cost(): number;
  target(): typeof Unit;
  forUnit(unit: Unit): Action;
  /** `choice` is one of `choices()`, by its type or that type's name: anything else does nothing. */
  perform(choice?: typeof Unit | string): void;
}
export default UpgradeUnit;
