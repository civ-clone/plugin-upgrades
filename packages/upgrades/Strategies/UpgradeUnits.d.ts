import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
/** The upgrade `unit` is offered where it stands, or `null`. */
export declare const upgradeFor: (unit: Unit) => UpgradeUnit | null;
/**
 * Before each of its turns, a computer player pays to upgrade up to `AI_UPGRADES_A_TURN` of its units standing in its
 *  cities, the strongest defenders first, while it has the price and its reserve more in gold (`aiUpgradeReserve`: the
 *  spending reserve, which its end-of-turn purchases keep too, so neither eats into the other's). An upgrade ends
 *  the unit's turn, which a unit holding a city loses nothing by.
 */
export declare class UpgradeUnits extends Strategy {
  private _cities;
  private _treasuries;
  private _units;
  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    units: UnitRegistry,
    treasuries: PlayerTreasuryRegistry
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default UpgradeUnits;
