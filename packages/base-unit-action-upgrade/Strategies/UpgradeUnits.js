"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpgradeUnits = exports.upgradeFor = void 0;
const AfterTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const UpgradeUnit_1 = __importDefault(require("../UpgradeUnit"));
const CanUpgradeHere_1 = require("../Rules/CanUpgradeHere");
const gold_1 = require("../lib/gold");
const UpgradeCost_1 = require("../Rules/UpgradeCost");
const upgradeTargets_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeTargets");
/** The upgrade `unit` is offered where it stands, or `null`. */
const upgradeFor = (unit) => {
    var _a;
    return (_a = unit
        .actions(unit.tile())
        .find((action) => action instanceof UpgradeUnit_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.upgradeFor = upgradeFor;
/**
 * At the end of each of its turns, a computer player pays to upgrade up to its policy's `aTurn` of its units standing
 *  in its cities, the strongest defenders first, while it has the price and its policy's `reserve` more in gold. Neither
 *  this nor simple-ai-client's `SpendTreasury` has a `Priority`, so they run in the order they were registered: whoever
 *  registers this does it after `SpendTreasury`, which finishes what the player's cities are building with whatever is
 *  over its own reserve. With the same reserve, an upgrade is then bought only with what that left, and never instead of
 *  a city's purchase. The Upgrades add-on's strategies are registered after the rules', and its harness checks the order
 *  in each set. An upgrade ends the unit's turn, which at its end loses it nothing.
 */
class UpgradeUnits extends Strategy_1.default {
    constructor(ruleRegistry, cities, units, treasuries, policy) {
        super(ruleRegistry);
        this._cities = cities;
        this._policy = policy;
        this._treasuries = treasuries;
        this._units = units;
    }
    handles(action) {
        return action instanceof AfterTurn_1.default;
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        const player = action.player(), treasury = (0, gold_1.goldOf)(this._treasuries, player);
        if (treasury === null) {
            return false;
        }
        const cities = this._cities.getByPlayer(player), reserve = this._policy.reserve(cities.length), candidates = cities
            .flatMap((city) => this._units.getByTile(city.tile()))
            .filter((unit) => unit.player() === player)
            .sort((a, b) => b.defence().value() - a.defence().value());
        let upgraded = 0;
        for (const unit of candidates) {
            if (upgraded >= this._policy.aTurn) {
                break;
            }
            const Target = (0, upgradeTargets_1.upgradeTargetOf)(unit, this.ruleRegistry()), Type = unit.sourceClass();
            // Asked before the unit's actions are, so none are made for a unit that has no upgrade it could buy here.
            if (Target === null ||
                Target === Type ||
                unit.moves().value() <= 0 ||
                !(0, CanUpgradeHere_1.canUpgradeHere)(unit, unit.tile(), this.ruleRegistry())) {
                continue;
            }
            const cost = (0, UpgradeCost_1.upgradeCost)(unit, Target, this.ruleRegistry());
            if (cost === null || treasury.value() < cost + reserve) {
                continue;
            }
            const upgrade = (0, exports.upgradeFor)(unit);
            // Where there's a choice, `Target` has to be one of them, as the price asked about was its.
            if (upgrade === null ||
                (upgrade.target() !== Target &&
                    !upgrade.choices().some(({ target }) => target === Target))) {
                continue;
            }
            unit.action(upgrade, ...(upgrade.target() === Target ? [] : [Target]));
            // Only an upgrade that went through counts towards the turn's.
            if (unit.sourceClass() !== Type) {
                upgraded++;
            }
        }
        return upgraded > 0;
    }
}
exports.UpgradeUnits = UpgradeUnits;
exports.default = UpgradeUnits;
//# sourceMappingURL=UpgradeUnits.js.map