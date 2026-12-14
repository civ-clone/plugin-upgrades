"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upgradeCost = exports.UpgradeCost = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/** What upgrading `unit` to `Target` costs its player, in gold: `(unit, Target) => gold`. */
class UpgradeCost extends Rule_1.default {
}
exports.UpgradeCost = UpgradeCost;
/**
 * What upgrading `unit` to `Target` costs: the first answer of the `UpgradeCost` rules, by priority, that is a number of
 *  0 or more. `null` when none answers, and the unit can't be upgraded for gold.
 */
const upgradeCost = (unit, Target, ruleRegistry = RuleRegistry_1.instance) => {
    var _a;
    return (_a = ruleRegistry
        .process(UpgradeCost, unit, Target)
        .find((cost) => typeof cost === 'number' && Number.isFinite(cost) && cost >= 0)) !== null && _a !== void 0 ? _a : null;
};
exports.upgradeCost = upgradeCost;
exports.default = UpgradeCost;
//# sourceMappingURL=UpgradeCost.js.map