"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upgradesToEntries = exports.pathTargets = exports.obsoletePathTarget = exports.pathTarget = exports.stepsAfter = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const Advance_1 = __importDefault(require("@civ-clone/core-science/Advance"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const UpgradeTarget_1 = __importDefault(require("@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget"));
const isAdvance = (target) => typeof target === 'function' && target.prototype instanceof Advance_1.default;
/** The steps after `Type` along `paths`, in order, stopping before any it has already been through. */
const stepsAfter = (paths, Type) => {
    const next = new Map(paths.map(([From, To]) => [From, To])), steps = [];
    for (let Step = next.get(Type); Step !== undefined && Step !== Type && !steps.includes(Step); Step = next.get(Step)) {
        steps.push(Step);
    }
    return steps;
};
exports.stepsAfter = stepsAfter;
// What `player` can build and what is obsolete for them, by the game's `requires` and `obsoletedBy` entries (an
//  `obsoletedBy` entry only while its rule is in play: a rule set can switch units going obsolete off).
const playerKnows = (player, { playerResearchRegistry, requirementRegistry, ruleRegistry, }) => {
    const research = playerResearchRegistry.getByPlayer(player), known = (target) => !isAdvance(target) || research.completed(target), inPlay = (entry) => {
        const rule = ruleRegistry.getById(entry.id);
        return rule === null || rule.enabled();
    };
    return {
        buildable: (Type) => requirementRegistry
            .for(Type, 'requires')
            .every((entry) => (0, Requirement_1.met)(entry, known)),
        obsolete: (Type) => requirementRegistry
            .for(Type, 'obsoletedBy')
            .some((entry) => inPlay(entry) &&
            (0, Requirement_1.met)(entry, (target) => isAdvance(target) && known(target))),
    };
};
/**
 * What a unit of `player`'s upgrades to for gold along `paths`: the furthest step after its type that its player can
 *  build and that isn't yet obsolete for them, as Civilization V upgrades to the latest unit of a line. A step they
 *  can't build yet is passed over, as is one already obsolete, so a Trireme becomes a Transport for a player who has
 *  Industrialization but not Navigation, and a Horseman isn't left behind once Knights are.
 */
const pathTarget = (paths, Type, player, registries) => {
    var _a;
    const { buildable, obsolete } = playerKnows(player, registries);
    return ((_a = (0, exports.stepsAfter)(paths, Type)
        .reverse()
        .find((Step) => buildable(Step) && !obsolete(Step))) !== null && _a !== void 0 ? _a : null);
};
exports.pathTarget = pathTarget;
/**
 * What Leonardo's Workshop makes a unit of `player`'s into along `paths`, as Civilization II's does: only a unit whose
 *  type is obsolete for its player, and one upgrade at a time, to the first step along its path that they can build and
 *  that isn't obsolete for them too, so it never becomes another obsolete type. A Warrior isn't touched at Bronze
 *  Working; at Gunpowder, which makes the Spearman obsolete as well, it becomes a Musketman. Where the first such step
 *  is further on than the next, it is still the first, never the furthest.
 */
const obsoletePathTarget = (paths, Type, player, registries) => {
    var _a;
    const { buildable, obsolete } = playerKnows(player, registries);
    if (!obsolete(Type)) {
        return null;
    }
    return ((_a = (0, exports.stepsAfter)(paths, Type).find((Step) => buildable(Step) && !obsolete(Step))) !== null && _a !== void 0 ? _a : null);
};
exports.obsoletePathTarget = obsoletePathTarget;
/** An `UpgradeTarget` rule answering from `paths` (`pathTarget`), for the unit's own player. */
const pathTargets = (id, paths, registries) => new UpgradeTarget_1.default(id, new Effect_1.default((unit) => (0, exports.pathTarget)(paths, unit.sourceClass(), unit.player(), registries)));
exports.pathTargets = pathTargets;
/** The paths as `upgradesTo` entries of the game's `requirements`, for the Civilopedia. No rule is made from them. */
const upgradesToEntries = (idPrefix, paths) => paths.map(([From, To]) => new Requirement_1.Requirement({
    id: `${idPrefix}/${From.name}`,
    subject: From,
    relation: 'upgradesTo',
    targets: [To],
}));
exports.upgradesToEntries = upgradesToEntries;
//# sourceMappingURL=pathTargets.js.map