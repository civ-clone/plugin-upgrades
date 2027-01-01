import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import UpgradeUnit from '../UpgradeUnit';
import { canUpgradeHere } from '../Rules/CanUpgradeHere';
import { goldOf } from '../lib/gold';
import { upgradeCost } from '../Rules/UpgradeCost';
import { upgradeTargetOf } from '@civ-clone/base-unit-upgrade/lib/upgradeTargets';

/** The upgrade `unit` is offered where it stands, or `null`. */
export const upgradeFor = (unit: Unit): UpgradeUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof UpgradeUnit) as
    | UpgradeUnit
    | undefined) ?? null;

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
export class UpgradeUnits extends Strategy {
  private _cities: CityRegistry;
  private _policy: UpgradePolicy;
  private _treasuries: PlayerTreasuryRegistry;
  private _units: UnitRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    units: UnitRegistry,
    treasuries: PlayerTreasuryRegistry,
    policy: UpgradePolicy
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._policy = policy;
    this._treasuries = treasuries;
    this._units = units;
  }

  handles(action: PlayerAction): boolean {
    return action instanceof AfterTurn;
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

    const cities = this._cities.getByPlayer(player),
      reserve = this._policy.reserve(cities.length),
      candidates = cities
        .flatMap((city) => this._units.getByTile(city.tile()))
        .filter((unit: Unit): boolean => unit.player() === player)
        .sort(
          (a: Unit, b: Unit): number =>
            b.defence().value() - a.defence().value()
        );

    let upgraded = 0;

    for (const unit of candidates) {
      if (upgraded >= this._policy.aTurn) {
        break;
      }

      const Target = upgradeTargetOf(unit, this.ruleRegistry()),
        Type = unit.sourceClass<typeof Unit>();

      // Asked before the unit's actions are, so none are made for a unit that has no upgrade it could buy here.
      if (
        Target === null ||
        Target === Type ||
        unit.moves().value() <= 0 ||
        !canUpgradeHere(unit, unit.tile(), this.ruleRegistry())
      ) {
        continue;
      }

      const cost = upgradeCost(unit, Target, this.ruleRegistry());

      if (cost === null || treasury.value() < cost + reserve) {
        continue;
      }

      const upgrade = upgradeFor(unit);

      // Where there's a choice, `Target` has to be one of them, as the price asked about was its.
      if (
        upgrade === null ||
        (upgrade.target() !== Target &&
          !upgrade.choices().some(({ target }) => target === Target))
      ) {
        continue;
      }

      unit.action(upgrade, ...(upgrade.target() === Target ? [] : [Target]));

      // Only an upgrade that went through counts towards the turn's.
      if (unit.sourceClass<typeof Unit>() !== Type) {
        upgraded++;
      }
    }

    return upgraded > 0;
  }
}

export default UpgradeUnits;
