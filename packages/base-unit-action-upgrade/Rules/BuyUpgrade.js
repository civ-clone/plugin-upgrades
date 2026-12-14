"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuyUpgrade = void 0;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
/**
 * A player pays for `unit` to become `Target`, at `cost` gold: `(unit, Target, cost, action)`. What that does (spending
 *  the gold, upgrading the unit, what it keeps) is the rules'. With none, paying does nothing.
 */
class BuyUpgrade extends Rule_1.default {
}
exports.BuyUpgrade = BuyUpgrade;
exports.default = BuyUpgrade;
//# sourceMappingURL=BuyUpgrade.js.map