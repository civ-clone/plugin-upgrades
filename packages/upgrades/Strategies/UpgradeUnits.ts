import { AI_UPGRADES_A_TURN, AI_UPGRADE_RESERVE } from '../numbers';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import { goldOf } from '../lib/gold';

/** The upgrade `unit` is offered where it stands, or `null`. */
export const upgradeFor = (unit: Unit): UpgradeUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof UpgradeUnit) as
    | UpgradeUnit
    | undefined) ?? null;

/**
 * Before each of its turns, a computer player pays to upgrade up to `AI_UPGRADES_A_TURN` of its units standing in its
 *  cities, the strongest defenders first, while it has `AI_UPGRADE_RESERVE` times the price in gold. An upgrade ends
 *  the unit's turn, which a unit holding a city loses nothing by.
 */
export class UpgradeUnits extends Strategy {
  private _cities: CityRegistry;
  private _treasuries: PlayerTreasuryRegistry;
  private _units: UnitRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    units: UnitRegistry,
    treasuries: PlayerTreasuryRegistry
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._treasuries = treasuries;
    this._units = units;
  }

  handles(action: PlayerAction): boolean {
    return action instanceof BeforeTurn;
  }

  attempt(action: PlayerAction): boolean {
    if (!this.handles(action)) {
      return false;
    }

    const player = action.player() as Player,
      treasury = goldOf(this._treasuries, player);

    if (treasury === null) {
      return false;
    }

    const candidates = this._cities
      .getByPlayer(player)
      .flatMap((city) => this._units.getByTile(city.tile()))
      .filter((unit: Unit): boolean => unit.player() === player)
      .sort(
        (a: Unit, b: Unit): number =>
          b.defence().value() - a.defence().value()
      );

    let upgraded = 0;

    for (const unit of candidates) {
      if (upgraded >= AI_UPGRADES_A_TURN) {
        break;
      }

      const upgrade = upgradeFor(unit);

      if (
        upgrade === null ||
        treasury.value() < upgrade.cost() * AI_UPGRADE_RESERVE
      ) {
        continue;
      }

      unit.action(upgrade);

      upgraded++;
    }

    return upgraded > 0;
  }
}

export default UpgradeUnits;
