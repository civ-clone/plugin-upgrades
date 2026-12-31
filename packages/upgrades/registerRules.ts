import { AI_UPGRADES_A_TURN, aiUpgradeReserve } from './numbers';
import CanUpgradeHere from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { paidUpgradeRules } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';
import { registerUpgradedEmit } from '@civ-clone/base-unit-upgrade/lib/upgradedRules';
import { shieldCost, upgradePrice } from './lib/cost';

export { paidUpgradeOf } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';

type UnitType = typeof Unit;

/**
 * Where `player`'s units can be upgraded: in a game with borders (any of their cities holds its own tile, as a city
 *  always does where there is territory), anywhere they hold; otherwise in or beside one of their cities.
 */
export const upgradesOn = (game: Game, unit: Unit, tile: Tile): boolean => {
  const player = unit.player(),
    cities = game.cities.getByPlayer(player);

  if (cities.some((city: City): boolean => holderOf(city.tile()) !== null)) {
    return holderOf(tile) === player;
  }

  return cities.some(
    (city: City): boolean =>
      city.tile() === tile || city.tile().isNeighbourOf(tile)
  );
};

/** The add-on's rules and strategy, in `game`. */
export const register = (game: Game): void => {
  game.rules.register(
    ...paidUpgradeRules('upgrades', game),
    new UpgradeCost(
      'upgrades:unit/upgrade-cost',
      new Effect((unit: Unit, Target: UnitType): number =>
        upgradePrice(
          shieldCost(unit.sourceClass<UnitType>(), game.rules),
          shieldCost(Target, game.rules)
        )
      )
    ),
    new CanUpgradeHere(
      'upgrades:unit/can-upgrade-here',
      new Effect((unit: Unit, tile: Tile): boolean =>
        upgradesOn(game, unit, tile)
      )
    )
  );

  // One rule announces each upgrade, whoever registers it first.
  registerUpgradedEmit(game.rules, game.engine, 'upgrades:unit/upgraded/emit');

  game.strategies.register(
    new UpgradeUnits(
      game.rules,
      game.cities,
      game.units,
      game.playerTreasuries,
      { reserve: aiUpgradeReserve, aTurn: AI_UPGRADES_A_TURN }
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
