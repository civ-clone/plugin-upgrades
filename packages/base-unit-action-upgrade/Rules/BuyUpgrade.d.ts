import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import type UpgradeUnit from '../UpgradeUnit';
/**
 * A player pays for `unit` to become `Target`, at `cost` gold: `(unit, Target, cost, action)`. What that does (spending
 *  the gold, upgrading the unit, what it keeps) is the rules'. With none, paying does nothing.
 */
export declare class BuyUpgrade extends Rule<[
    Unit,
    typeof Unit,
    number,
    UpgradeUnit
], void> {
}
export default BuyUpgrade;
