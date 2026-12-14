import {
  Requirement,
  Target,
  met,
} from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import Effect from '@civ-clone/core-rule/Effect';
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

const isAdvance = (target: Target): target is typeof Advance =>
  typeof target === 'function' && target.prototype instanceof Advance;

/** The steps after `Type` along `paths`, in order, stopping before any it has already been through. */
export const stepsAfter = (paths: UpgradePaths, Type: UnitType): UnitType[] => {
  const next = new Map<UnitType, UnitType>(
      paths.map(([From, To]): [UnitType, UnitType] => [From, To])
    ),
    steps: UnitType[] = [];

  for (
    let Step = next.get(Type);
    Step !== undefined && Step !== Type && !steps.includes(Step);
    Step = next.get(Step)
  ) {
    steps.push(Step);
  }

  return steps;
};

// What `player` can build and what is obsolete for them, by the game's `requires` and `obsoletedBy` entries (an
//  `obsoletedBy` entry only while its rule is in play: a rule set can switch units going obsolete off).
const playerKnows = (
  player: Player,
  {
    playerResearchRegistry,
    requirementRegistry,
    ruleRegistry,
  }: PathTargetsRegistries
) => {
  const research = playerResearchRegistry.getByPlayer(player),
    known = (target: Target): boolean =>
      !isAdvance(target) || research.completed(target),
    inPlay = (entry: Requirement): boolean => {
      const rule = ruleRegistry.getById(entry.id);

      return rule === null || rule.enabled();
    };

  return {
    buildable: (Type: UnitType): boolean =>
      requirementRegistry
        .for(Type, 'requires')
        .every((entry: Requirement): boolean => met(entry, known)),
    obsolete: (Type: UnitType): boolean =>
      requirementRegistry
        .for(Type, 'obsoletedBy')
        .some(
          (entry: Requirement): boolean =>
            inPlay(entry) &&
            met(
              entry,
              (target: Target): boolean => isAdvance(target) && known(target)
            )
        ),
  };
};

/**
 * What a unit of `player`'s upgrades to for gold along `paths`: the furthest step after its type that its player can
 *  build and that isn't yet obsolete for them, as Civilization V upgrades to the latest unit of a line. A step they
 *  can't build yet is passed over, as is one already obsolete, so a Trireme becomes a Transport for a player who has
 *  Industrialization but not Navigation, and a Horseman isn't left behind once Knights are.
 */
export const pathTarget = (
  paths: UpgradePaths,
  Type: UnitType,
  player: Player,
  registries: PathTargetsRegistries
): UnitType | null => {
  const { buildable, obsolete } = playerKnows(player, registries);

  return (
    stepsAfter(paths, Type)
      .reverse()
      .find((Step: UnitType): boolean => buildable(Step) && !obsolete(Step)) ??
    null
  );
};

/**
 * What Leonardo's Workshop makes a unit of `player`'s into along `paths`, as Civilization II's does: only a unit whose
 *  type is obsolete for its player, and one upgrade at a time, to the first step along its path that they can build and
 *  that isn't obsolete for them too, so it never becomes another obsolete type. A Warrior isn't touched at Bronze
 *  Working; at Gunpowder, which makes the Spearman obsolete as well, it becomes a Musketman. Where the first such step
 *  is further on than the next, it is still the first, never the furthest.
 */
export const obsoletePathTarget = (
  paths: UpgradePaths,
  Type: UnitType,
  player: Player,
  registries: PathTargetsRegistries
): UnitType | null => {
  const { buildable, obsolete } = playerKnows(player, registries);

  if (!obsolete(Type)) {
    return null;
  }

  return (
    stepsAfter(paths, Type).find(
      (Step: UnitType): boolean => buildable(Step) && !obsolete(Step)
    ) ?? null
  );
};

/** An `UpgradeTarget` rule answering from `paths` (`pathTarget`), for the unit's own player. */
export const pathTargets = (
  id: string,
  paths: UpgradePaths,
  registries: PathTargetsRegistries
): UpgradeTarget =>
  new UpgradeTarget(
    id,
    new Effect((unit: Unit): UnitType | null =>
      pathTarget(paths, unit.sourceClass<UnitType>(), unit.player(), registries)
    )
  );

/** The paths as `upgradesTo` entries of the game's `requirements`, for the Civilopedia. No rule is made from them. */
export const upgradesToEntries = (
  idPrefix: string,
  paths: UpgradePaths
): Requirement[] =>
  paths.map(
    ([From, To]): Requirement =>
      new Requirement({
        id: `${idPrefix}/${From.name}`,
        subject: From,
        relation: 'upgradesTo',
        targets: [To],
      })
  );

declare global {
  interface RequirementRelationMap {
    /** What a unit becomes when it's upgraded. Only says so: no rule is made from it. */
    upgradesTo: true;
  }
}
