import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import UpgradeUnit from '../UpgradeUnit';
/** The upgrade `unit` is offered where it stands, or `null`: to `Target`, of several, where that's given. */
export declare const upgradeFor: (
  unit: Unit,
  Target?: typeof Unit
) => UpgradeUnit | null;
/** How freely computer players pay for upgrades. */
export interface UpgradePolicy {
  /** What a player with `cities` cities keeps after paying. */
  reserve: (cities: number) => number;
  /** The most units one pays to upgrade in a turn. */
  aTurn: number;
}
/**
 * At the end of each of its turns, a computer player pays to upgrade up to its policy's `aTurn` of its units standing
 *  in its cities, the strongest defenders first, while it has the price and its policy's `reserve` more in gold. Neither
 *  this nor simple-ai-client's `SpendTreasury` has a `Priority`, so they run in the order they were registered: whoever
 *  registers this does it after `SpendTreasury`, which finishes what the player's cities are building with whatever is
 *  over its own reserve. With the same reserve, an upgrade is then bought only with what that left, and never instead of
 *  a city's purchase. The Upgrades add-on's strategies are registered after the rules', and its harness checks the order
 *  in each set. An upgrade ends the unit's turn, which at its end loses it nothing.
 */
export declare class UpgradeUnits extends Strategy {
  private _cities;
  private _policy;
  private _treasuries;
  private _units;
  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    units: UnitRegistry,
    treasuries: PlayerTreasuryRegistry,
    policy: UpgradePolicy
  );
  handles(action: PlayerAction): boolean;
  attempt(action: PlayerAction): boolean;
}
export default UpgradeUnits;
