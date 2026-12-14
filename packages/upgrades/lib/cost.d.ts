import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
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
export declare const upgradePrice: (
  fromShields: number,
  toShields: number,
  { base, perShield, perTargetShield, exponent, rounding }?: UpgradePriceOptions
) => number;
/** What a unit of `Type` costs to build, in shields, by the game's rules: `Infinity` when they don't say. */
export declare const shieldCost: (
  Type: typeof Unit,
  ruleRegistry?: RuleRegistry
) => number;
