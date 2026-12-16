import { Requirement } from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import Priority from '@civ-clone/core-rule/Priority';
import BuildCost from '@civ-clone/core-city-build/Rules/BuildCost';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Game from '@civ-clone/core-game/Game';
import LeonardosWorkshop from '@civ-clone/base-wonder-leonardosworkshop/LeonardosWorkshop';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { Upgrade } from '@civ-clone/base-unit-upgrade/lib/upgradeUnits';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
export { LeonardosWorkshop };
/**
 * What Leonardo's Workshop makes `unit` into, where a rule set's answer differs from its `UpgradeTarget` rules': a
 *  set whose paid upgrades go to the furthest unit along a path, while the Wonder, as Civilization II's, takes only an
 *  obsolete unit one step (upgrades-civ1). The first answer that isn't `null`, by priority, wins.
 */
export declare class LeonardosWorkshopTarget extends Rule<[Unit], typeof Unit | null> {
}
/**
 * What Leonardo's Workshop makes `unit` into: the `LeonardosWorkshopTarget` rules' answer, where the game has any,
 *  and otherwise the `UpgradeTarget` rules' (`upgradeTargetOf`), as for Civilization II, whose table already takes
 *  only an obsolete unit, one step. `null` too where an `UpgradeAllowed` rule refuses it (`mayUpgrade`).
 */
export declare const leonardosWorkshopTargetOf: (unit: Unit, ruleRegistry: RuleRegistry) => typeof Unit | null;
/** Where a rule goes among the others of its type: straight before or after the rule with this id (core-rule's `Before`, `After`). */
export type Placement = {
    before: string;
} | {
    after: string;
};
export interface LeonardosWorkshopOptions {
    /** What its rules' and entries' ids start with. Default `leonardos-workshop`. */
    prefix?: string;
    /** In shields. Default `LEONARDOS_WORKSHOP_COST`, Civilization II's. */
    cost?: number;
    /** Default `LEONARDOS_WORKSHOP_REQUIRES`, Invention. */
    requires?: typeof Advance;
    /** Default `LEONARDOS_WORKSHOP_OBSOLETED_BY`, Automobile. */
    obsoletedBy?: typeof Advance;
    /**
     * `Captured` rules that give the captor an advance later, one their client chooses: the first registered is waited
     *  for (or the first, if none is yet), so the capture's pass runs straight after that advance's own (base-unit-upgrade's
     *  `capturedUpgradeRule`).
     */
    waitForRules?: readonly string[];
}
/** Leonardo's Workshop, in pieces, for a rule set to place itself, or for `register` to add as they come. */
export interface LeonardosWorkshopPieces {
    Wonder: typeof LeonardosWorkshop;
    /** What it costs. */
    cost: BuildCost[];
    /** The advance it needs, as an entry of the game's `requirements`, made into its `Build` rule by base-wonder. */
    requires: Requirement[];
    /** The advance that ends it, for the world, made into the rule that announces it by base-wonder. */
    obsoletedBy: Requirement[];
    /** Upgrades its holder's units after each advance they're given, however they got it. */
    advance: Complete;
    /** Upgrades its player's units when it's completed. */
    built: BuildingComplete;
    /** Upgrades the captor's units when its city is taken, or after the advance they take from it. */
    captured: Captured;
    /**
     * An upgrade it makes takes the unit's veteran status (`Veteran`) away, and leaves any other promotion. Another
     *  cause's (a paid one) doesn't.
     */
    upgraded: Upgraded[];
    /** What the three run, for its player. */
    upgrade: (player: Player) => Upgrade[];
}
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
export declare const leonardosWorkshop: (game: Game, { prefix, cost, requires, obsoletedBy, waitForRules, }?: LeonardosWorkshopOptions) => LeonardosWorkshopPieces;
/** Whether `game` has Leonardo's Workshop already: a city could be given it to build. */
export declare const hasLeonardosWorkshop: (game: Game) => boolean;
export interface RegisterOptions extends LeonardosWorkshopOptions {
    /**
     * Where each of its rules goes, by the piece's name: such as the advance's rule straight before a rule set's Great
     *  Library check, where Civilization II has it. The first whose rule is registered is used, or else the first, which
     *  takes effect if that rule comes later; until then, or with none, the rule runs at `Normal` priority.
     */
    place?: Partial<Record<'advance' | 'built' | 'captured', readonly Placement[]>>;
}
/**
 * Adds Leonardo's Workshop to `game`: a city can build it, its rules and entries are registered, and the one rule that
 *  announces an upgrade (`registerUpgradedEmit`, under `<prefix>:unit/upgraded/emit` if there's none yet). Returns its
 *  pieces.
 */
export declare const register: (game: Game, { place, ...options }?: RegisterOptions) => LeonardosWorkshopPieces;
/**
 * `rule`, with `priority` in place of its own: a rule of its type, with its id and what it says it does, that asks
 *  `rule` whether it applies and has it apply.
 */
export declare const withPriority: <R extends Rule<any, any>>(rule: R, priority: Priority) => R;
export default leonardosWorkshop;
