"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.canUpgradeHere = exports.CanUpgradeHere = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/** Whether `unit` can be upgraded for gold on `tile`: `(unit, tile) => boolean`. */
class CanUpgradeHere extends Rule_1.default {
}
exports.CanUpgradeHere = CanUpgradeHere;
/**
 * Whether `unit` can be upgraded for gold on `tile`: some `CanUpgradeHere` rule says so, and none says not. With none,
 *  nowhere.
 */
const canUpgradeHere = (unit, tile, ruleRegistry = RuleRegistry_1.instance) => {
    const answers = ruleRegistry.process(CanUpgradeHere, unit, tile);
    return answers.length > 0 && answers.every((answer) => answer === true);
};
exports.canUpgradeHere = canUpgradeHere;
exports.default = CanUpgradeHere;
//# sourceMappingURL=CanUpgradeHere.js.map