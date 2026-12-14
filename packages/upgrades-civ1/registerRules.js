"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const pathTargets_1 = require("@civ-clone/upgrades/lib/pathTargets");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const leonardosWorkshop_1 = require("@civ-clone/base-leonardos-workshop/leonardosWorkshop");
const paths_1 = __importDefault(require("./paths"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/**
 * What Civilization's units upgrade to, in a game with Upgrades, along their paths (`civ1Paths`):
 *  - for gold, the furthest unit along the path that their player can build and that isn't obsolete for them yet (an
 *    `UpgradeTarget` rule, `pathTarget`), offered as soon as the player can build it;
 *  - by Leonardo's Workshop, as Civilization II's, only a unit that is obsolete for its player, one upgrade at a time,
 *    to the first unit along its path that they can build and that isn't obsolete for them too (a
 *    `LeonardosWorkshopTarget` rule, `obsoletePathTarget`).
 * Also the paths as `upgradesTo` entries, for the Civilopedia.
 */
const register = (game) => {
    const registries = {
        playerResearchRegistry: game.playerResearch,
        requirementRegistry: game.requirements,
        ruleRegistry: game.rules,
    };
    game.requirements.add(null, ...(0, pathTargets_1.upgradesToEntries)('upgrades-civ1:unit/upgrades-to', paths_1.default));
    game.rules.register((0, pathTargets_1.pathTargets)('upgrades-civ1:unit/upgrade-target', paths_1.default, registries), new leonardosWorkshop_1.LeonardosWorkshopTarget('upgrades-civ1:unit/leonardos-workshop-target', new Effect_1.default((unit) => (0, pathTargets_1.obsoletePathTarget)(paths_1.default, unit.sourceClass(), unit.player(), registries))));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map