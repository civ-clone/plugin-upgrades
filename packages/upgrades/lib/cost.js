"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.shieldCost = exports.upgradePrice = void 0;
const numbers_1 = require("../numbers");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const BuildItem_1 = __importDefault(require("@civ-clone/core-city-build/BuildItem"));
/**
 * What upgrading from a type that costs `fromShields` to build to one that costs `toShields` costs, in gold:
 *  `(base + perShield × max(0, to − from) + perTargetShield × to) ^ exponent`, rounded to `rounding`, and never less
 *  than it.
 */
const upgradePrice = (fromShields, toShields, { base = numbers_1.UPGRADE_BASE_COST, perShield = numbers_1.UPGRADE_COST_PER_SHIELD, perTargetShield = numbers_1.UPGRADE_COST_PER_TARGET_SHIELD, exponent = numbers_1.UPGRADE_COST_EXPONENT, rounding = numbers_1.UPGRADE_COST_ROUNDING, } = {}) => {
    const raw = Math.pow(base +
        perShield * Math.max(0, toShields - fromShields) +
        perTargetShield * toShields, exponent);
    return Math.max(rounding, Math.round(raw / rounding) * rounding);
};
exports.upgradePrice = upgradePrice;
/** What a unit of `Type` costs to build, in shields, by the game's rules: `Infinity` when they don't say. */
const shieldCost = (Type, ruleRegistry = RuleRegistry_1.instance) => new BuildItem_1.default(Type, null, ruleRegistry)
    .cost()
    .value();
exports.shieldCost = shieldCost;
//# sourceMappingURL=cost.js.map