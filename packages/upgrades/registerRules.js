"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.upgradesOn = exports.paidUpgradeOf = void 0;
const numbers_1 = require("./numbers");
const CanUpgradeHere_1 = __importDefault(require("@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const UpgradeCost_1 = __importDefault(require("@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost"));
const UpgradeUnits_1 = __importDefault(require("@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const paidUpgrades_1 = require("@civ-clone/base-unit-action-upgrade/lib/paidUpgrades");
const upgradedRules_1 = require("@civ-clone/base-unit-upgrade/lib/upgradedRules");
const cost_1 = require("./lib/cost");
var paidUpgrades_2 = require("@civ-clone/base-unit-action-upgrade/lib/paidUpgrades");
Object.defineProperty(exports, "paidUpgradeOf", { enumerable: true, get: function () { return paidUpgrades_2.paidUpgradeOf; } });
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
    game.rules.register(...(0, paidUpgrades_1.paidUpgradeRules)('upgrades', game), new UpgradeCost_1.default('upgrades:unit/upgrade-cost', new Effect_1.default((unit, Target) => (0, cost_1.upgradePrice)((0, cost_1.shieldCost)(unit.sourceClass(), game.rules), (0, cost_1.shieldCost)(Target, game.rules)))), new CanUpgradeHere_1.default('upgrades:unit/can-upgrade-here', new Effect_1.default((unit, tile) => (0, exports.upgradesOn)(game, unit, tile))));
    // One rule announces each upgrade, whoever registers it first.
    (0, upgradedRules_1.registerUpgradedEmit)(game.rules, game.engine, 'upgrades:unit/upgraded/emit');
    game.strategies.register(new UpgradeUnits_1.default(game.rules, game.cities, game.units, game.playerTreasuries, { reserve: numbers_1.aiUpgradeReserve, aTurn: numbers_1.AI_UPGRADES_A_TURN }));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map