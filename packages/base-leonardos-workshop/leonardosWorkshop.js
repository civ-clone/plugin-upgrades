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
exports.withPriority = exports.register = exports.hasLeonardosWorkshop = exports.leonardosWorkshop = exports.leonardosWorkshopTargetOf = exports.LeonardosWorkshopTarget = exports.LeonardosWorkshop = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const numbers_1 = require("./numbers");
const wonderUpgradeRules_1 = require("@civ-clone/base-unit-upgrade/lib/wonderUpgradeRules");
const upgradedRules_1 = __importStar(require("@civ-clone/base-unit-upgrade/lib/upgradedRules"));
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const LeonardosWorkshop_1 = __importDefault(require("@civ-clone/base-wonder-leonardosworkshop/LeonardosWorkshop"));
exports.LeonardosWorkshop = LeonardosWorkshop_1.default;
const Rule_1 = __importDefault(require("@civ-clone/core-rule/Rule"));
const upgradeUnits_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeUnits");
const Veteran_1 = __importDefault(require("@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran"));
const buildRules_1 = require("@civ-clone/base-wonder/lib/buildRules");
const obsoleteRules_1 = require("@civ-clone/base-wonder/lib/obsoleteRules");
const hasWonder_1 = require("@civ-clone/base-wonder/lib/hasWonder");
const upgradeTargets_1 = require("@civ-clone/base-unit-upgrade/lib/upgradeTargets");
const UpgradeCause_1 = require("@civ-clone/base-unit-upgrade/lib/UpgradeCause");
/**
 * What Leonardo's Workshop makes `unit` into, where a rule set's answer differs from its `UpgradeTarget` rules': a
 *  set whose paid upgrades go to the furthest unit along a path, while the Wonder, as Civilization II's, takes only an
 *  obsolete unit one step (upgrades-civ1). The first answer that isn't `null`, by priority, wins.
 */
class LeonardosWorkshopTarget extends Rule_1.default {
}
exports.LeonardosWorkshopTarget = LeonardosWorkshopTarget;
/**
 * What Leonardo's Workshop makes `unit` into: the `LeonardosWorkshopTarget` rules' answer, where the game has any,
 *  and otherwise the `UpgradeTarget` rules' (`upgradeTargetOf`), as for Civilization II, whose table already takes
 *  only an obsolete unit, one step.
 */
const leonardosWorkshopTargetOf = (unit, ruleRegistry) => {
    var _a;
    return ruleRegistry.get(LeonardosWorkshopTarget).length === 0
        ? (0, upgradeTargets_1.upgradeTargetOf)(unit, ruleRegistry)
        : (_a = ruleRegistry
            .process(LeonardosWorkshopTarget, unit)
            .find((Target) => typeof Target === 'function')) !== null && _a !== void 0 ? _a : null;
};
exports.leonardosWorkshopTargetOf = leonardosWorkshopTargetOf;
/**
 * Leonardo's Workshop, as Civilization II's (OpenCiv2 `civ_leonardo_upgrade` and its three callers): while its player
 *  holds it and nobody knows Automobile, each of their units with an upgrade becomes it, all at once, one step each, in
 *  the order the game holds them, after each advance they're given, when it's completed, and for the captor when its
 *  city is taken. Each upgrade loses the unit its veteran status, and is announced once.
 *
 * What a unit becomes is `leonardosWorkshopTargetOf`'s answer: the `LeonardosWorkshopTarget` rules' where a rule set
 *  has them, and otherwise the `UpgradeTarget` rules' (base-unit-upgrade's `upgradeTargetOf`), such as Civilization
 *  II's unit table, so a unit can become its own type, as in the original (it loses its veteran
 *  status and nothing else). Each is upgraded in place by base-unit-upgrade's `upgradeUnit`, with the cause
 *  `{ kind: 'wonder', Wonder: LeonardosWorkshop }`.
 */
const leonardosWorkshop = (game, { prefix = 'leonardos-workshop', cost = numbers_1.LEONARDOS_WORKSHOP_COST, requires = numbers_1.LEONARDOS_WORKSHOP_REQUIRES, obsoletedBy = numbers_1.LEONARDOS_WORKSHOP_OBSOLETED_BY, waitForRules = [], } = {}) => {
    var _a;
    const cause = (0, UpgradeCause_1.wonderCause)(LeonardosWorkshop_1.default), wait = (0, wonderUpgradeRules_1.upgradeWait)(), upgrade = (player) => (0, hasWonder_1.playerOwnsWonder)(player, LeonardosWorkshop_1.default, game.wonders, game.playerResearch, game.requirements)
        ? game.units
            .getByPlayer(player)
            // A copy: a rule may change the registry.
            .slice()
            .flatMap((unit) => {
            const Target = (0, exports.leonardosWorkshopTargetOf)(unit, game.rules);
            return Target === null
                ? []
                : [
                    (0, upgradeUnits_1.upgradeUnit)(unit, Target, cause, {
                        ruleRegistry: game.rules,
                        transportRegistry: game.transports,
                        transportRuleRegistry: game.rules,
                    }),
                ];
        })
        : [], 
    // The first of them registered, or the first, which takes effect if it comes later.
    waitFor = (_a = waitForRules.find((id) => game.rules.getById(id) !== null)) !== null && _a !== void 0 ? _a : waitForRules[0];
    return {
        Wonder: LeonardosWorkshop_1.default,
        cost: (0, BuildCost_1.buildCost)(LeonardosWorkshop_1.default, cost, `${prefix}:city/build-cost`),
        requires: (0, Requirement_1.table)(`${prefix}:city/build/requires-advance`, 'requires', [
            [LeonardosWorkshop_1.default, requires],
        ]),
        obsoletedBy: (0, Requirement_1.table)(`${prefix}:wonder/obsolete`, 'obsoletedBy', [[LeonardosWorkshop_1.default, obsoletedBy]], { range: 'world' }),
        advance: (0, wonderUpgradeRules_1.advanceUpgradeRule)(`${prefix}:player/research-complete/leonardos-workshop`, upgrade, { wait, description: (0, wonderUpgradeRules_1.wonderUpgradeDescription)(LeonardosWorkshop_1.default) }),
        built: (0, wonderUpgradeRules_1.builtUpgradeRule)(`${prefix}:city/building-complete/leonardos-workshop`, LeonardosWorkshop_1.default, upgrade),
        captured: (0, wonderUpgradeRules_1.capturedUpgradeRule)(`${prefix}:city/captured/leonardos-workshop`, LeonardosWorkshop_1.default, upgrade, {
            playerResearchRegistry: game.playerResearch,
            requirementRegistry: game.requirements,
            wonderRegistry: game.wonders,
            waitFor: waitFor === undefined
                ? undefined
                : { ruleId: waitFor, wait, ruleRegistry: game.rules },
        }),
        upgraded: (0, upgradedRules_1.default)(`${prefix}:unit/upgraded`, {
            loses: [Veteran_1.default],
            cause: { kind: 'wonder', Wonder: LeonardosWorkshop_1.default },
            emit: false,
            engine: game.engine,
            unitImprovementRegistry: game.unitImprovements,
        }),
        upgrade,
    };
};
exports.leonardosWorkshop = leonardosWorkshop;
/** Whether `game` has Leonardo's Workshop already: a city could be given it to build. */
const hasLeonardosWorkshop = (game) => game.availableCityBuildItems
    .entries()
    .some((Item) => Item === LeonardosWorkshop_1.default ||
    (typeof Item === 'function' &&
        Item.prototype instanceof LeonardosWorkshop_1.default));
exports.hasLeonardosWorkshop = hasLeonardosWorkshop;
/**
 * Adds Leonardo's Workshop to `game`: a city can build it, its rules and entries are registered, and the one rule that
 *  announces an upgrade (`registerUpgradedEmit`, under `<prefix>:unit/upgraded/emit` if there's none yet). Returns its
 *  pieces.
 */
const register = (game, { place = {}, ...options } = {}) => {
    var _a;
    const pieces = (0, exports.leonardosWorkshop)(game, options), prefix = (_a = options.prefix) !== null && _a !== void 0 ? _a : 'leonardos-workshop', 
    // The first placement whose rule is there, or the first, which takes effect if its rule comes later.
    placed = (name, rule) => {
        var _a, _b;
        const candidates = (_a = place[name]) !== null && _a !== void 0 ? _a : [], idOf = (placement) => 'before' in placement ? placement.before : placement.after, at = (_b = candidates.find((placement) => game.rules.getById(idOf(placement)) !== null)) !== null && _b !== void 0 ? _b : candidates[0];
        return at === undefined
            ? rule
            : (0, exports.withPriority)(rule, 'before' in at ? new Priorities_1.Before(at.before) : new Priorities_1.After(at.after));
    };
    pieces.advance = placed('advance', pieces.advance);
    pieces.built = placed('built', pieces.built);
    pieces.captured = placed('captured', pieces.captured);
    game.availableCityBuildItems.register(LeonardosWorkshop_1.default);
    game.requirements.add((0, buildRules_1.deriveBuildRules)(game.playerResearch, game.wonders, game.cityImprovements), ...pieces.requires);
    game.requirements.add((0, obsoleteRules_1.deriveObsoleteRules)(game.playerResearch, game.rules, game.wonders), ...pieces.obsoletedBy);
    game.rules.register(...pieces.cost, pieces.advance, pieces.built, pieces.captured, ...pieces.upgraded);
    (0, upgradedRules_1.registerUpgradedEmit)(game.rules, game.engine, `${prefix}:unit/upgraded/emit`);
    return pieces;
};
exports.register = register;
/**
 * `rule`, with `priority` in place of its own: a rule of its type, with its id and what it says it does, that asks
 *  `rule` whether it applies and has it apply.
 */
const withPriority = (rule, priority) => {
    const RuleType = rule.constructor, id = rule.id(), descriptions = rule.descriptions();
    return new RuleType(...(id === null ? [] : [id]), priority, new Criterion_1.default((...args) => rule.validate(...args)), new Effect_1.default((...args) => rule.process(...args)), ...(descriptions.length === 0 ? [] : [new Description_1.default(...descriptions)]));
};
exports.withPriority = withPriority;
exports.default = exports.leonardosWorkshop;
//# sourceMappingURL=leonardosWorkshop.js.map