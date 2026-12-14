import {
  obsoletePathTarget,
  pathTargets,
  upgradesToEntries,
} from '@civ-clone/upgrades/lib/pathTargets';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { LeonardosWorkshopTarget } from '@civ-clone/base-leonardos-workshop/leonardosWorkshop';
import Unit from '@civ-clone/core-unit/Unit';
import civ1Paths from './paths';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * What Civilization's units upgrade to, in a game with Upgrades, along their paths (`civ1Paths`):
 *  - for gold, the furthest unit along the path that their player can build and that isn't obsolete for them yet (an
 *    `UpgradeTarget` rule, `pathTarget`), offered as soon as the player can build it;
 *  - by Leonardo's Workshop, as Civilization II's, only a unit that is obsolete for its player, one upgrade at a time,
 *    to the first unit along its path that they can build and that isn't obsolete for them too (a
 *    `LeonardosWorkshopTarget` rule, `obsoletePathTarget`).
 * Also the paths as `upgradesTo` entries, for the Civilopedia.
 */
export const register = (game: Game): void => {
  const registries = {
    playerResearchRegistry: game.playerResearch,
    requirementRegistry: game.requirements,
    ruleRegistry: game.rules,
  };

  game.requirements.add(
    null,
    ...upgradesToEntries('upgrades-civ1:unit/upgrades-to', civ1Paths)
  );

  game.rules.register(
    pathTargets('upgrades-civ1:unit/upgrade-target', civ1Paths, registries),
    new LeonardosWorkshopTarget(
      'upgrades-civ1:unit/leonardos-workshop-target',
      new Effect((unit: Unit): typeof Unit | null =>
        obsoletePathTarget(
          civ1Paths,
          unit.sourceClass<typeof Unit>(),
          unit.player(),
          registries
        )
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
