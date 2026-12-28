// For the `upgradesTo` relation it declares.
import '@civ-clone/upgrades/lib/pathTargets';
import Advance from '@civ-clone/core-science/Advance';
import Game from '@civ-clone/core-game/Game';
import { Gunpowder } from '@civ-clone/civ2-science/Advances';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import Unit from '@civ-clone/core-unit/Unit';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { unitTypes } from '@civ-clone/civ2-unit/lib/unitTable';
import { upgradeOptions } from '@civ-clone/civ2-unit/lib/upgrade';
import { upgradeTarget } from '@civ-clone/base-unit-upgrade/lib/upgradeTarget';

type UnitType = typeof Unit;

// What a unit of `Type` becomes for a player who knows each advance `knows` says, by civ2-unit's own table and options.
//  Those ask only a unit's type and what its player knows, so stand-ins answer for both.
const targetFor = (
  Type: UnitType,
  knows: (AdvanceType: typeof Advance) => boolean
): UnitType | null =>
  upgradeTarget(
    { sourceClass: () => Type, player: () => null } as unknown as Unit,
    upgradeOptions({
      playerResearchRegistry: {
        getByPlayer: () => ({ completed: knows }),
      } as unknown as PlayerResearchRegistry,
    })
  );

/**
 * Each unit of Civilization II's with what it may become: one type, or two for the Warrior and the Spearman,
 *  which take the ordinary step until their player knows Gunpowder and skip to the Musketman after. A unit with none, or that would only become its own type, is left out.
 */
export const civ2Upgrades = (): [UnitType, UnitType[]][] =>
  unitTypes
    .map((Type): [UnitType, UnitType[]] => [
      Type,
      [
        ...new Set(
          [
            targetFor(Type, (AdvanceType) => AdvanceType !== Gunpowder),
            targetFor(Type, () => true),
          ].filter(
            (Target): Target is UnitType => Target !== null && Target !== Type
          )
        ),
      ],
    ])
    .filter(([, targets]) => targets.length > 0);

/**
 * What Civilization II's units upgrade to, as `upgradesTo` entries for the Civilopedia. Only that: civ2-unit's own
 *  `UpgradeTarget` rule already decides what an upgrade, bought or by Leonardo's Workshop, makes a unit into.
 */
export const register = (game: Game): void =>
  game.requirements.add(
    null,
    ...civ2Upgrades().map(
      ([From, targets]): Requirement =>
        new Requirement({
          id: `upgrades-civ2:unit/upgrades-to/${From.name}`,
          subject: From,
          relation: 'upgradesTo',
          targets,
          mode: 'any',
        })
    )
  );

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
