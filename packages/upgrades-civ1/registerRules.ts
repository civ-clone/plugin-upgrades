import {
  pathTargets,
  upgradesToEntries,
} from '@civ-clone/upgrades/lib/pathTargets';
import Game from '@civ-clone/core-game/Game';
import civ1Paths from './paths';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * What Civilization's units upgrade to, in a game with Upgrades: the first unit along their path (`civ1Paths`) their
 *  player can build, as an `UpgradeTarget` rule, which Leonardo's Workshop and paid upgrades both ask. Also the paths
 *  as `upgradesTo` entries, for the Civilopedia.
 */
export const register = (game: Game): void => {
  game.requirements.add(
    null,
    ...upgradesToEntries('upgrades-civ1:unit/upgrades-to', civ1Paths)
  );

  game.rules.register(
    pathTargets('upgrades-civ1:unit/upgrade-target', civ1Paths, {
      playerResearchRegistry: game.playerResearch,
      requirementRegistry: game.requirements,
      ruleRegistry: game.rules,
    })
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
