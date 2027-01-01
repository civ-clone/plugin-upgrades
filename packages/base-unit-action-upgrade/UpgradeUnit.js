"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpgradeUnit = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = __importDefault(require("@civ-clone/core-unit/Action"));
const BuyUpgrade_1 = __importDefault(require("./Rules/BuyUpgrade"));
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * A unit's player pays `cost()` gold for it to become a `target()`, where it stands. What paying does is up to the
 *  `BuyUpgrade` rules: an add-on's spends the gold and upgrades the unit, and says what the unit keeps. A client is sent
 *  `cost` and `target`, so it can say what the upgrade costs and what the unit becomes.
 *
 * Where the unit has several types to choose from, `choices()` has them all, which a client is sent too, and
 *  `perform` takes the one chosen: the type, or its name. `target()` is what it becomes when none is.
 */
class UpgradeUnit extends Action_1.default {
    constructor(from, to, unit, target, cost, ruleRegistry = RuleRegistry_1.instance, choices = []) {
        super(from, to, unit, ruleRegistry);
        this._choices = choices;
        this._cost = cost;
        this._target = target;
        this.addKey('cost', 'target');
        if (choices.length > 0) {
            this.addKey('choices');
        }
    }
    choices() {
        return this._choices;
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
        return new UpgradeUnit(this.from(), this.to(), unit, this._target, this._cost, this.ruleRegistry(), this._choices);
    }
    /** `choice` is one of `choices()`, by its type or that type's name: anything else does nothing. */
    perform(choice) {
        const chosen = choice === undefined
            ? { target: this._target, cost: this._cost }
            : this._choices.find(({ target }) => typeof choice === 'string'
                ? (0, DataObject_1.typeNameOf)(target) === choice
                : target === choice);
        if (chosen === undefined) {
            return;
        }
        this.ruleRegistry().process(BuyUpgrade_1.default, this.unit(), chosen.target, chosen.cost, this);
    }
}
exports.UpgradeUnit = UpgradeUnit;
exports.default = UpgradeUnit;
//# sourceMappingURL=UpgradeUnit.js.map