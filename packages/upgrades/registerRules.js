"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.upgradesOn = exports.paidUpgradeOf = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const CanUpgradeHere_1 = __importStar(require("@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere"));
const UpgradeCost_1 = __importStar(require("@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost"));
const cost_1 = require("./lib/cost");
const BuyUpgrade_1 = __importDefault(require("@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const UpgradeUnit_1 = __importDefault(require("@civ-clone/base-unit-action-upgrade/UpgradeUnit"));
const UpgradeUnits_1 = __importDefault(require("./Strategies/UpgradeUnits"));
const Upgraded_1 = __importDefault(require("@civ-clone/base-unit-upgrade/lib/Rules/Upgraded"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const gold_1 = require("./lib/gold");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const upgradedRules_1 = require("@civ-clone/base-unit-upgrade/lib/upgradedRules");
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
 * Where `player`'s units can be upgraded: in a game with borders (any of their cities holds its own tile, as a city
 *  always does where there is territory), anywhere they hold; otherwise in or beside one of their cities.
 */
const upgradesOn = (game, unit, tile) => {
    const player = unit.player(), cities = game.cities.getByPlayer(player);
    if (cities.some((city) => (0, TileOwner_1.holderOf)(city.tile()) !== null)) {
        return (0, TileOwner_1.holderOf)(tile) === player;
    }
    return cities.some((city) => city.tile() === tile || city.tile().isNeighbourOf(tile));
};
exports.upgradesOn = upgradesOn;
/** The add-on's rules and strategy, in `game`. */
const register = (game) => {
    game.rules.register(
    // Upgrading a unit for gold, where it stands, offered while it has moves left and isn't aboard a ship, and even
    //  when its player can't pay: a client says what it costs, and why it can't be done.
    new Action_1.Action('upgrades:unit/action/upgrade', Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => !game.transports.hasUnit(unit)), new Criterion_1.default((unit, to) => (0, exports.paidUpgradeOf)(game, unit) !== null &&
        (0, CanUpgradeHere_1.canUpgradeHere)(unit, to, game.rules)), new Effect_1.default((unit, to, from) => {
        const { Target, cost } = (0, exports.paidUpgradeOf)(game, unit);
        return new UpgradeUnit_1.default(from, to, unit, Target, cost, game.rules);
    })), new UpgradeCost_1.default('upgrades:unit/upgrade-cost', new Effect_1.default((unit, Target) => (0, cost_1.upgradePrice)((0, cost_1.shieldCost)(unit.sourceClass(), game.rules), (0, cost_1.shieldCost)(Target, game.rules)))), new CanUpgradeHere_1.default('upgrades:unit/can-upgrade-here', new Effect_1.default((unit, tile) => (0, exports.upgradesOn)(game, unit, tile))), 
    // Paying: only for the upgrade on offer now, at its price, from gold the player has, for a unit with moves left that
    //  isn't aboard a ship, where it may be bought.
    new BuyUpgrade_1.default('upgrades:unit/buy-upgrade', new Effect_1.default((unit, Target, cost) => {
        const treasury = (0, gold_1.goldOf)(game.playerTreasuries, unit.player()), offered = (0, exports.paidUpgradeOf)(game, unit);
        if (treasury === null ||
            treasury.value() < cost ||
            offered === null ||
            offered.Target !== Target ||
            offered.cost !== cost ||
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
    new Upgraded_1.default('upgrades:unit/upgraded/end-turn', new High_1.default(), new Criterion_1.default((unit, from, cause) => (cause === null || cause === void 0 ? void 0 : cause.kind) === 'paid'), new Effect_1.default((unit) => {
        unit.moves().set(0);
        unit.setActive(false);
    })));
    // One rule announces each upgrade, whoever registers it first.
    (0, upgradedRules_1.registerUpgradedEmit)(game.rules, game.engine, 'upgrades:unit/upgraded/emit');
    game.strategies.register(new UpgradeUnits_1.default(game.rules, game.cities, game.units, game.playerTreasuries));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map