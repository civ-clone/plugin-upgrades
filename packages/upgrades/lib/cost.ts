import {
  UPGRADE_BASE_COST,
  UPGRADE_COST_EXPONENT,
  UPGRADE_COST_PER_SHIELD,
  UPGRADE_COST_PER_TARGET_SHIELD,
  UPGRADE_COST_ROUNDING,
} from '../numbers';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import { IBuildable } from '@civ-clone/core-city-build/Buildable';
import Unit from '@civ-clone/core-unit/Unit';

export interface UpgradePriceOptions {
  base?: number;
  perShield?: number;
  perTargetShield?: number;
  exponent?: number;
  rounding?: number;
}

/**
 * What upgrading from a type that costs `fromShields` to build to one that costs `toShields` costs, in gold:
 *  `(base + perShield × max(0, to − from) + perTargetShield × to) ^ exponent`, rounded to `rounding`, and never less
 *  than it.
 */
export const upgradePrice = (
  fromShields: number,
  toShields: number,
  {
    base = UPGRADE_BASE_COST,
    perShield = UPGRADE_COST_PER_SHIELD,
    perTargetShield = UPGRADE_COST_PER_TARGET_SHIELD,
    exponent = UPGRADE_COST_EXPONENT,
    rounding = UPGRADE_COST_ROUNDING,
  }: UpgradePriceOptions = {}
): number => {
  const raw = Math.pow(
    base +
      perShield * Math.max(0, toShields - fromShields) +
      perTargetShield * toShields,
    exponent
  );

  return Math.max(rounding, Math.round(raw / rounding) * rounding);
};

/** What a unit of `Type` costs to build, in shields, by the game's rules: `Infinity` when they don't say. */
export const shieldCost = (
  Type: typeof Unit,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): number =>
  new BuildItem(Type as unknown as IBuildable, null, ruleRegistry)
    .cost()
    .value();
