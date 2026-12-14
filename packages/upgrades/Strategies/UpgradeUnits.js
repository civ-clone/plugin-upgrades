"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpgradeUnits = exports.upgradeFor = void 0;
const numbers_1 = require("../numbers");
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const UpgradeUnit_1 = __importDefault(require("@civ-clone/base-unit-action-upgrade/UpgradeUnit"));
const gold_1 = require("../lib/gold");
/** The upgrade `unit` is offered where it stands, or `null`. */
const upgradeFor = (unit) => {
    var _a;
    return (_a = unit
        .actions(unit.tile())
        .find((action) => action instanceof UpgradeUnit_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.upgradeFor = upgradeFor;
/**
 * Before each of its turns, a computer player pays to upgrade up to `AI_UPGRADES_A_TURN` of its units standing in its
 *  cities, the strongest defenders first, while it has `AI_UPGRADE_RESERVE` times the price in gold. An upgrade ends
 *  the unit's turn, which a unit holding a city loses nothing by.
 */
class UpgradeUnits extends Strategy_1.default {
    constructor(ruleRegistry, cities, units, treasuries) {
        super(ruleRegistry);
        this._cities = cities;
        this._treasuries = treasuries;
        this._units = units;
    }
    handles(action) {
        return action instanceof BeforeTurn_1.default;
    }
    attempt(action) {
        if (!this.handles(action)) {
            return false;
        }
        const player = action.player(), treasury = (0, gold_1.goldOf)(this._treasuries, player);
        if (treasury === null) {
            return false;
        }
        const candidates = this._cities
            .getByPlayer(player)
            .flatMap((city) => this._units.getByTile(city.tile()))
            .filter((unit) => unit.player() === player)
            .sort((a, b) => b.defence().value() - a.defence().value());
        let upgraded = 0;
        for (const unit of candidates) {
            if (upgraded >= numbers_1.AI_UPGRADES_A_TURN) {
                break;
            }
            const upgrade = (0, exports.upgradeFor)(unit);
            if (upgrade === null ||
                treasury.value() < upgrade.cost() * numbers_1.AI_UPGRADE_RESERVE) {
                continue;
            }
            unit.action(upgrade);
            upgraded++;
        }
        return upgraded > 0;
    }
}
exports.UpgradeUnits = UpgradeUnits;
exports.default = UpgradeUnits;
//# sourceMappingURL=UpgradeUnits.js.map