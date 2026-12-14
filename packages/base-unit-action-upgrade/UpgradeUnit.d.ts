import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A unit's player pays `cost()` gold for it to become a `target()`, where it stands. What paying does is up to the
 *  `BuyUpgrade` rules: an add-on's spends the gold and upgrades the unit, and says what the unit keeps. A client is sent
 *  `cost` and `target`, so it can say what the upgrade costs and what the unit becomes.
 */
export declare class UpgradeUnit extends Action {
  private _cost;
  private _target;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    target: typeof Unit,
    cost: number,
    ruleRegistry?: RuleRegistry
  );
  cost(): number;
  target(): typeof Unit;
  forUnit(unit: Unit): Action;
  perform(): void;
}
export default UpgradeUnit;
