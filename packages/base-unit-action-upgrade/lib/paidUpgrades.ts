import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import BuyUpgrade from '../Rules/BuyUpgrade';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeUnit, { UpgradeChoice } from '../UpgradeUnit';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
import { UpgradeCause } from '@civ-clone/base-unit-upgrade/lib/UpgradeCause';
import { canUpgradeHere } from '../Rules/CanUpgradeHere';
import { goldOf } from './gold';
import { mayUpgrade } from '@civ-clone/base-unit-upgrade/lib/mayUpgrade';
import { upgradeCost } from '../Rules/UpgradeCost';
import { upgradeTargetOf } from '@civ-clone/base-unit-upgrade/lib/upgradeTargets';
import { upgradeUnit } from '@civ-clone/base-unit-upgrade/lib/upgradeUnits';

type UnitType = typeof Unit;

/** What the rules here read. */
export type PaidUpgradesGame = Pick<
  Game,
  'playerTreasuries' | 'rules' | 'transports'
>;

/**
 * What `unit` can be upgraded to for gold now, with the price: the `UpgradeTarget` rules' answer, if it's another type
 *  and the `UpgradeCost` rules price it. `null` otherwise.
 */
export const paidUpgradeOf = (
  game: Pick<Game, 'rules'>,
  unit: Unit
): { Target: UnitType; cost: number } | null => {
  const Target = upgradeTargetOf(unit, game.rules);

  if (Target === null || Target === unit.sourceClass<UnitType>()) {
    return null;
  }

  const cost = upgradeCost(unit, Target, game.rules);

  return cost === null ? null : { Target, cost };
};

/** For rules where a unit has more than one type to choose from, all offered in one action. */
export interface UpgradeChoices {
  /** Every type a unit may ever be upgraded to, in the order they're offered. */
  Targets: readonly UnitType[];
  /** Whether `unit` can become `Target` now, whatever that costs. */
  canBecome: (unit: Unit, Target: UnitType) => boolean;
}

/**
 * Upgrading a unit for gold: the action on offer, what paying for it does, and that it ends the unit's turn, with ids
 *  that start with `prefix`. What a unit becomes, what that costs and where it can be done are the rule set's or
 *  add-on's own `UpgradeTarget`, `UpgradeCost` and `CanUpgradeHere` rules, and so is announcing it
 *  (`registerUpgradedEmit`).
 *
 * With `choices`, the action has all of those that are open to the unit (`UpgradeUnit#choices`), and one of them is for
 *  when none is chosen: the `UpgradeTarget` rules' answer, or the first should that be none of them.
 */
export const paidUpgradeRules = (
  prefix: string,
  game: PaidUpgradesGame,
  choices?: UpgradeChoices
): (BuyUpgrade | UnitActionRule | Upgraded)[] => {
  // What becoming `Target` costs `unit`, or `null` where that isn't open to it.
  const costOf = (unit: Unit, Target: UnitType): number | null => {
      if (choices === undefined) {
        const offered = paidUpgradeOf(game, unit);

        return offered?.Target === Target ? offered.cost : null;
      }

      return choices.Targets.includes(Target) &&
        Target !== unit.sourceClass<UnitType>() &&
        choices.canBecome(unit, Target) &&
        mayUpgrade(unit, Target, game.rules)
        ? upgradeCost(unit, Target, game.rules)
        : null;
    },
    openTo = (unit: Unit): UpgradeChoice[] =>
      [...new Set(choices?.Targets)].flatMap((Target): UpgradeChoice[] => {
        const cost = costOf(unit, Target);

        return cost === null ? [] : [{ target: Target, cost }];
      });

  return [
    // Upgrading a unit for gold, where it stands, offered while it has moves left and isn't aboard a ship, and even
    //  when its player can't pay: a client says what it costs, and why it can't be done.
    new UnitActionRule(
      `${prefix}:unit/action/upgrade`,
      hasMovesLeft,
      isCurrentTile,
      new Criterion((unit: Unit): boolean => !game.transports.hasUnit(unit)),
      new Criterion(
        (unit: Unit, to: Tile): boolean =>
          canUpgradeHere(unit, to, game.rules) &&
          (choices === undefined
            ? paidUpgradeOf(game, unit) !== null
            : choices.Targets.some((Target) => costOf(unit, Target) !== null))
      ),
      new Effect((unit: Unit, to: Tile, from: Tile): UpgradeUnit => {
        if (choices === undefined) {
          const { Target, cost } = paidUpgradeOf(game, unit)!;

          return new UpgradeUnit(from, to, unit, Target, cost, game.rules);
        }

        const open = openTo(unit),
          Usual = upgradeTargetOf(unit, game.rules),
          { target, cost } =
            open.find(({ target }) => target === Usual) ?? open[0];

        return new UpgradeUnit(from, to, unit, target, cost, game.rules, open);
      })
    ),
    // Paying: only for an upgrade on offer now, at its price, from gold the player has, for a unit with moves left that
    //  isn't aboard a ship, where it may be bought.
    new BuyUpgrade(
      `${prefix}:unit/buy-upgrade`,
      new Effect((unit: Unit, Target: UnitType, cost: number): void => {
        const treasury = goldOf(game.playerTreasuries, unit.player());

        if (
          treasury === null ||
          treasury.value() < cost ||
          costOf(unit, Target) !== cost ||
          unit.moves().value() <= 0 ||
          game.transports.hasUnit(unit) ||
          !canUpgradeHere(unit, unit.tile(), game.rules)
        ) {
          return;
        }

        treasury.subtract(cost);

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
      })
    ),
    // A paid upgrade ends the unit's turn. It keeps its veteran status and its damage.
    new Upgraded(
      `${prefix}:unit/upgraded/end-turn`,
      new High(),
      new Criterion(
        (unit: Unit, from: UnitType, cause?: UpgradeCause): boolean =>
          cause?.kind === 'paid'
      ),
      new Effect((unit: Unit): void => {
        unit.moves().set(0);
        unit.setActive(false);
      })
    ),
  ];
};

export default paidUpgradeRules;
