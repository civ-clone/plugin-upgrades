"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.civ2Upgrades = void 0;
// For the `upgradesTo` relation it declares.
require("@civ-clone/upgrades/lib/pathTargets");
const Advances_1 = require("@civ-clone/civ2-science/Advances");
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const unitTable_1 = require("@civ-clone/civ2-unit/lib/unitTable");
const upgrade_1 = require("@civ-clone/civ2-unit/lib/upgrade");
const upgradeTarget_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeTarget");
// What a unit of `Type` becomes for a player who knows each advance `knows` says, by civ2-unit's own table and options.
//  Those ask only a unit's type and what its player knows, so stand-ins answer for both.
const targetFor = (Type, knows) => (0, upgradeTarget_1.upgradeTarget)({ sourceClass: () => Type, player: () => null }, (0, upgrade_1.upgradeOptions)({
    playerResearchRegistry: {
        getByPlayer: () => ({ completed: knows }),
    },
}));
/**
 * Each unit of Civilization II's with what it may become: one type, or two for the Warrior and the Spearman,
 *  which take the ordinary step until their player knows Gunpowder and skip to the Musketman after. A unit with none, or that would only become its own type, is left out.
 */
const civ2Upgrades = () => unitTable_1.unitTypes
    .map((Type) => [
    Type,
    [
        ...new Set([
            targetFor(Type, (AdvanceType) => AdvanceType !== Advances_1.Gunpowder),
            targetFor(Type, () => true),
        ].filter((Target) => Target !== null && Target !== Type)),
    ],
])
    .filter(([, targets]) => targets.length > 0);
exports.civ2Upgrades = civ2Upgrades;
/**
 * What Civilization II's units upgrade to, as `upgradesTo` entries for the Civilopedia. Only that: civ2-unit's own
 *  `UpgradeTarget` rule already decides what an upgrade, bought or by Leonardo's Workshop, makes a unit into.
 */
const register = (game) => game.requirements.add(null, ...(0, exports.civ2Upgrades)().map(([From, targets]) => new Requirement_1.Requirement({
    id: `upgrades-civ2:unit/upgrades-to/${From.name}`,
    subject: From,
    relation: 'upgradesTo',
    targets,
    mode: 'any',
})));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map