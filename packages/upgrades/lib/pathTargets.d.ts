import { Requirement } from '@civ-clone/core-requirement/Requirement';
import Player from '@civ-clone/core-player/Player';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RequirementRegistry } from '@civ-clone/core-requirement/RequirementRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
export type UnitType = typeof Unit;
/** Each type's next step: `[From, To]`, read as a chain, so `[[A, B], [B, C]]` is A → B → C. */
export type UpgradePaths = readonly (readonly [UnitType, UnitType])[];
export interface PathTargetsRegistries {
  playerResearchRegistry: PlayerResearchRegistry;
  requirementRegistry: RequirementRegistry;
  /** Whether an entry's rule is in play: a rule set can switch units going obsolete off. */
  ruleRegistry: RuleRegistry;
}
/** The steps after `Type` along `paths`, in order, stopping before any it has already been through. */
export declare const stepsAfter: (
  paths: UpgradePaths,
  Type: UnitType
) => UnitType[];
/**
 * What a unit of `player`'s upgrades to for gold along `paths`: the furthest step after its type that its player can
 *  build and that isn't yet obsolete for them, as Civilization V upgrades to the latest unit of a line. A step they
 *  can't build yet is passed over, as is one already obsolete, so a Trireme becomes a Transport for a player who has
 *  Industrialization but not Navigation, and a Horseman isn't left behind once Knights are.
 */
export declare const pathTarget: (
  paths: UpgradePaths,
  Type: UnitType,
  player: Player,
  registries: PathTargetsRegistries
) => UnitType | null;
/**
 * What Leonardo's Workshop makes a unit of `player`'s into along `paths`, as Civilization II's does: only a unit whose
 *  type is obsolete for its player, and one upgrade at a time, to the first step along its path that they can build and
 *  that isn't obsolete for them too, so it never becomes another obsolete type. A Warrior isn't touched at Bronze
 *  Working; at Gunpowder, which makes the Spearman obsolete as well, it becomes a Musketman. Where the first such step
 *  is further on than the next, it is still the first, never the furthest.
 */
export declare const obsoletePathTarget: (
  paths: UpgradePaths,
  Type: UnitType,
  player: Player,
  registries: PathTargetsRegistries
) => UnitType | null;
/** An `UpgradeTarget` rule answering from `paths` (`pathTarget`), for the unit's own player. */
export declare const pathTargets: (
  id: string,
  paths: UpgradePaths,
  registries: PathTargetsRegistries
) => UpgradeTarget;
/** The paths as `upgradesTo` entries of the game's `requirements`, for the Civilopedia. No rule is made from them. */
export declare const upgradesToEntries: (
  idPrefix: string,
  paths: UpgradePaths
) => Requirement[];
declare global {
  interface RequirementRelationMap {
    /** What a unit becomes when it's upgraded. Only says so: no rule is made from it. */
    upgradesTo: true;
  }
}
