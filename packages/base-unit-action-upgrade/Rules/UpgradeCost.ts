import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';

/** What upgrading `unit` to `Target` costs its player, in gold: `(unit, Target) => gold`. */
export class UpgradeCost extends Rule<[Unit, typeof Unit], number> {}

/**
 * What upgrading `unit` to `Target` costs: the first answer of the `UpgradeCost` rules, by priority, that is a number of
 *  0 or more. `null` when none answers, and the unit can't be upgraded for gold.
 */
export const upgradeCost = (
  unit: Unit,
  Target: typeof Unit,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): number | null =>
  ruleRegistry
    .process(UpgradeCost, unit, Target)
    .find(
      (cost: number | void): cost is number =>
        typeof cost === 'number' && Number.isFinite(cost) && cost >= 0
    ) ?? null;

export default UpgradeCost;
