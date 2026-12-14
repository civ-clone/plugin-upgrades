"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upgradesToEntries = exports.pathTargets = exports.pathTarget = exports.stepsAfter = void 0;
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
/**
 * What a unit of `player`'s upgrades to along `paths`: the first step after its type that its player can build. A step
 *  whose advance they don't know ends the search (nothing further along is theirs yet); a step that is already obsolete
 *  for them is passed over for the next, so a Horseman isn't left behind once Knights are. Can build means each
 *  `requires` entry of the type's is met by the player's advances, and obsolete means an `obsoletedBy` entry of its is,
 *  while that entry's rule is in play.
 */
const pathTarget = (paths, Type, player, { playerResearchRegistry, requirementRegistry, ruleRegistry, }) => {
    const research = playerResearchRegistry.getByPlayer(player), known = (target) => !isAdvance(target) || research.completed(target), inPlay = (entry) => {
        const rule = ruleRegistry.getById(entry.id);
        return rule === null || rule.enabled();
    };
    for (const Step of (0, exports.stepsAfter)(paths, Type)) {
        if (!requirementRegistry
            .for(Step, 'requires')
            .every((entry) => (0, Requirement_1.met)(entry, known))) {
            return null;
        }
        if (requirementRegistry
            .for(Step, 'obsoletedBy')
            .some((entry) => inPlay(entry) &&
            (0, Requirement_1.met)(entry, (target) => isAdvance(target) && known(target)))) {
            continue;
        }
        return Step;
    }
    return null;
};
exports.pathTarget = pathTarget;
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