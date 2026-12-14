import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` can be upgraded for gold on `tile`: `(unit, tile) => boolean`. */
export declare class CanUpgradeHere extends Rule<[Unit, Tile], boolean> {}
/**
 * Whether `unit` can be upgraded for gold on `tile`: some `CanUpgradeHere` rule says so, and none says not. With none,
 *  nowhere.
 */
export declare const canUpgradeHere: (
  unit: Unit,
  tile: Tile,
  ruleRegistry?: RuleRegistry
) => boolean;
export default CanUpgradeHere;
