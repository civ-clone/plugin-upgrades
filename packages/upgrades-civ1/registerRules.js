"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const pathTargets_1 = require("@civ-clone/upgrades/lib/pathTargets");
const paths_1 = __importDefault(require("./paths"));
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/**
 * What Civilization's units upgrade to, in a game with Upgrades: the first unit along their path (`civ1Paths`) their
 *  player can build, as an `UpgradeTarget` rule, which Leonardo's Workshop and paid upgrades both ask. Also the paths
 *  as `upgradesTo` entries, for the Civilopedia.
 */
const register = (game) => {
    game.requirements.add(null, ...(0, pathTargets_1.upgradesToEntries)('upgrades-civ1:unit/upgrades-to', paths_1.default));
    game.rules.register((0, pathTargets_1.pathTargets)('upgrades-civ1:unit/upgrade-target', paths_1.default, {
        playerResearchRegistry: game.playerResearch,
        requirementRegistry: game.requirements,
        ruleRegistry: game.rules,
    }));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map