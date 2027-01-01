"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paidUpgradeRules = exports.paidUpgradeOf = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const BuyUpgrade_1 = __importDefault(require("../Rules/BuyUpgrade"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const UpgradeUnit_1 = __importDefault(require("../UpgradeUnit"));
const Upgraded_1 = __importDefault(require("@civ-clone/base-unit-upgrade/lib/Rules/Upgraded"));
const CanUpgradeHere_1 = require("../Rules/CanUpgradeHere");
const gold_1 = require("./gold");
const mayUpgrade_1 = require("@civ-clone/base-unit-upgrade/lib/mayUpgrade");
const UpgradeCost_1 = require("../Rules/UpgradeCost");
const upgradeTargets_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeTargets");
const upgradeUnits_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeUnits");
/**
 * What `unit` can be upgraded to for gold now, with the price: the `UpgradeTarget` rules' answer, if it's another type
 *  and the `UpgradeCost` rules price it. `null` otherwise.
 */
const paidUpgradeOf = (game, unit) => {
    const Target = (0, upgradeTargets_1.upgradeTargetOf)(unit, game.rules);
    if (Target === null || Target === unit.sourceClass()) {
        return null;
    }
    const cost = (0, UpgradeCost_1.upgradeCost)(unit, Target, game.rules);
    return cost === null ? null : { Target, cost };
};
exports.paidUpgradeOf = paidUpgradeOf;
/**
 * Upgrading a unit for gold: the action on offer, what paying for it does, and that it ends the unit's turn, with ids
 *  that start with `prefix`. What a unit becomes, what that costs and where it can be done are the rule set's or
 *  add-on's own `UpgradeTarget`, `UpgradeCost` and `CanUpgradeHere` rules, and so is announcing it
 *  (`registerUpgradedEmit`).
 *
 * With `choices`, the player is offered each of those in place of the `UpgradeTarget` rules' one answer, which is then
 *  only what a computer player goes for, and should be one of them.
 */
const paidUpgradeRules = (prefix, game, choices) => {
    // What becoming `Target` costs `unit`, or `null` where that isn't open to it.
    const costOf = (unit, Target) => {
        if (choices === undefined) {
            const offered = (0, exports.paidUpgradeOf)(game, unit);
            return (offered === null || offered === void 0 ? void 0 : offered.Target) === Target ? offered.cost : null;
        }
        return choices.Targets.includes(Target) &&
            Target !== unit.sourceClass() &&
            choices.canBecome(unit, Target) &&
            (0, mayUpgrade_1.mayUpgrade)(unit, Target, game.rules)
            ? (0, UpgradeCost_1.upgradeCost)(unit, Target, game.rules)
            : null;
    }, offer = (id, upgradeOf) => new Action_1.Action(id, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => !game.transports.hasUnit(unit)), new Criterion_1.default((unit, to) => upgradeOf(unit) !== null && (0, CanUpgradeHere_1.canUpgradeHere)(unit, to, game.rules)), new Effect_1.default((unit, to, from) => {
        const { Target, cost } = upgradeOf(unit);
        return new UpgradeUnit_1.default(from, to, unit, Target, cost, game.rules);
    }));
    return [
        // Upgrading a unit for gold, where it stands, offered while it has moves left and isn't aboard a ship, and even
        //  when its player can't pay: a client says what it costs, and why it can't be done.
        ...(choices === undefined
            ? [
                offer(`${prefix}:unit/action/upgrade`, (unit) => (0, exports.paidUpgradeOf)(game, unit)),
            ]
            : choices.Targets.map((Target) => offer(`${prefix}:unit/action/upgrade/${Target.name}`, (unit) => {
                const cost = costOf(unit, Target);
                return cost === null ? null : { Target, cost };
            }))),
        // Paying: only for an upgrade on offer now, at its price, from gold the player has, for a unit with moves left that
        //  isn't aboard a ship, where it may be bought.
        new BuyUpgrade_1.default(`${prefix}:unit/buy-upgrade`, new Effect_1.default((unit, Target, cost) => {
            const treasury = (0, gold_1.goldOf)(game.playerTreasuries, unit.player());
            if (treasury === null ||
                treasury.value() < cost ||
                costOf(unit, Target) !== cost ||
                unit.moves().value() <= 0 ||
                game.transports.hasUnit(unit) ||
                !(0, CanUpgradeHere_1.canUpgradeHere)(unit, unit.tile(), game.rules)) {
                return;
            }
            treasury.subtract(cost);
            (0, upgradeUnits_1.upgradeUnit)(unit, Target, { kind: 'paid', cost }, {
                ruleRegistry: game.rules,
                transportRegistry: game.transports,
                transportRuleRegistry: game.rules,
            });
        })),
        // A paid upgrade ends the unit's turn. It keeps its veteran status and its damage.
        new Upgraded_1.default(`${prefix}:unit/upgraded/end-turn`, new High_1.default(), new Criterion_1.default((unit, from, cause) => (cause === null || cause === void 0 ? void 0 : cause.kind) === 'paid'), new Effect_1.default((unit) => {
            unit.moves().set(0);
            unit.setActive(false);
        })),
    ];
};
exports.paidUpgradeRules = paidUpgradeRules;
exports.default = exports.paidUpgradeRules;
//# sourceMappingURL=paidUpgrades.js.map