"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpgradeUnit = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const BuyUpgrade_1 = __importDefault(require("./Rules/BuyUpgrade"));
/**
 * A unit's player pays `cost()` gold for it to become a `target()`, where it stands. What paying does is up to the
 *  `BuyUpgrade` rules: an add-on's spends the gold and upgrades the unit, and says what the unit keeps. A client is sent
 *  `cost` and `target`, so it can say what the upgrade costs and what the unit becomes.
 */
class UpgradeUnit extends Action_1.default {
    constructor(from, to, unit, target, cost, ruleRegistry = RuleRegistry_1.instance) {
        super(from, to, unit, ruleRegistry);
        this._cost = cost;
        this._target = target;
        this.addKey('cost', 'target');
    }
    cost() {
        return this._cost;
    }
    target() {
        return this._target;
    }
    // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
    //  the target goes.
    // Typed as `Action`: a subclass with a member of its own isn't assignable to it (civ-clone/web-renderer#21).
    forUnit(unit) {
        return new UpgradeUnit(this.from(), this.to(), unit, this._target, this._cost, this.ruleRegistry());
    }
    perform() {
        this.ruleRegistry().process(BuyUpgrade_1.default, this.unit(), this._target, this._cost, this);
    }
}
exports.UpgradeUnit = UpgradeUnit;
exports.default = UpgradeUnit;
//# sourceMappingURL=UpgradeUnit.js.map