import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import CanUpgradeHere, {
  canUpgradeHere,
} from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import UpgradeCost, {
  upgradeCost,
} from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import { shieldCost, upgradePrice } from './lib/cost';
import BuyUpgrade from '@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import UpgradeUnits from './Strategies/UpgradeUnits';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
import { UpgradeCause } from '@civ-clone/base-unit-upgrade/lib/UpgradeCause';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { goldOf } from './lib/gold';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { registerUpgradedEmit } from '@civ-clone/base-unit-upgrade/lib/upgradedRules';
import { upgradeTargetOf } from '@civ-clone/base-unit-upgrade/lib/upgradeTargets';
import { upgradeUnit } from '@civ-clone/base-unit-upgrade/lib/upgradeUnits';

type UnitType = typeof Unit;

/**
 * What `unit` can be upgraded to for gold now, with the price: the `UpgradeTarget` rules' answer, if it's another type
 *  and the `UpgradeCost` rules price it. `null` otherwise.
 */
export const paidUpgradeOf = (
  game: Game,
  unit: Unit
): { Target: UnitType; cost: number } | null => {
  const Target = upgradeTargetOf(unit, game.rules);

  if (Target === null || Target === unit.sourceClass<UnitType>()) {
    return null;
  }

  const cost = upgradeCost(unit, Target, game.rules);

  return cost === null ? null : { Target, cost };
};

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
    // Upgrading a unit for gold, where it stands, offered while it has moves left and isn't aboard a ship, and even
    //  when its player can't pay: a client says what it costs, and why it can't be done.
    new UnitActionRule(
      'upgrades:unit/action/upgrade',
      hasMovesLeft,
      isCurrentTile,
      new Criterion((unit: Unit): boolean => !game.transports.hasUnit(unit)),
      new Criterion(
        (unit: Unit, to: Tile): boolean =>
          paidUpgradeOf(game, unit) !== null &&
          canUpgradeHere(unit, to, game.rules)
      ),
      new Effect((unit: Unit, to: Tile, from: Tile): UpgradeUnit => {
        const { Target, cost } = paidUpgradeOf(game, unit)!;

        return new UpgradeUnit(from, to, unit, Target, cost, game.rules);
      })
    ),
    new UpgradeCost(
      'upgrades:unit/upgrade-cost',
      new Effect(
        (unit: Unit, Target: UnitType): number =>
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
    ),
    // Paying: only for the upgrade on offer now, at its price, from gold the player has.
    new BuyUpgrade(
      'upgrades:unit/buy-upgrade',
      new Effect(
        (unit: Unit, Target: UnitType, cost: number): void => {
          const treasury = goldOf(game.playerTreasuries, unit.player()),
            offered = paidUpgradeOf(game, unit);

          if (
            treasury === null ||
            treasury.value() < cost ||
            offered === null ||
            offered.Target !== Target ||
            offered.cost !== cost ||
            unit.moves().value() <= 0 ||
            !canUpgradeHere(unit, unit.tile(), game.rules)
          ) {
            return;
          }

          treasury.subtract(cost, 'upgrades:unit/buy-upgrade');

          upgradeUnit(
            unit,
            Target,
            { kind: 'paid', cost },
            {
              ruleRegistry: game.rules,
              transportRegistry: game.transports,
              transportRuleRegistry: game.rules,
            }
          );
        }
      )
    ),
    // A paid upgrade ends the unit's turn. It keeps its veteran status and its damage.
    new Upgraded(
      'upgrades:unit/upgraded/end-turn',
      new High(),
      new Criterion(
        (unit: Unit, from: UnitType, cause?: UpgradeCause): boolean =>
          cause?.kind === 'paid'
      ),
      new Effect((unit: Unit): void => {
        unit.moves().set(0);
        unit.setActive(false);
      })
    )
  );

  // One rule announces each upgrade, whoever registers it first.
  registerUpgradedEmit(game.rules, game.engine, 'upgrades:unit/upgraded/emit');

  game.strategies.register(
    new UpgradeUnits(
      game.rules,
      game.cities,
      game.units,
      game.playerTreasuries
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
