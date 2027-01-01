import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import BuyUpgrade from './Rules/BuyUpgrade';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** A type the unit could become, and its price. */
export interface UpgradeChoice {
  target: typeof Unit;
  cost: number;
}

/**
 * A unit's player pays `cost()` gold for it to become a `target()`, where it stands. What paying does is up to the
 *  `BuyUpgrade` rules: an add-on's spends the gold and upgrades the unit, and says what the unit keeps. A client is sent
 *  `cost` and `target`, so it can say what the upgrade costs and what the unit becomes.
 *
 * Where the unit has several types to choose from, `choices()` has them all, which a client is sent too, and
 *  `perform` takes the one chosen: the type, or its name. `target()` is what it becomes when none is.
 */
export class UpgradeUnit extends Action {
  private _choices: readonly UpgradeChoice[];
  private _cost: number;
  private _target: typeof Unit;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    target: typeof Unit,
    cost: number,
    ruleRegistry: RuleRegistry = ruleRegistryInstance,
    choices: readonly UpgradeChoice[] = []
  ) {
    super(from, to, unit, ruleRegistry);

    this._choices = choices;
    this._cost = cost;
    this._target = target;

    this.addKey('cost', 'target');

    if (choices.length > 0) {
      this.addKey('choices');
    }
  }

  choices(): readonly UpgradeChoice[] {
    return this._choices;
  }

  cost(): number {
    return this._cost;
  }

  target(): typeof Unit {
    return this._target;
  }

  // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
  //  the target goes.
  // Typed as `Action`: a subclass with a member of its own isn't assignable to it (civ-clone/web-renderer#21).
  forUnit(unit: Unit): Action {
    return new UpgradeUnit(
      this.from(),
      this.to(),
      unit,
      this._target,
      this._cost,
      this.ruleRegistry(),
      this._choices
    ) as unknown as Action;
  }

  /** `choice` is one of `choices()`, by its type or that type's name: anything else does nothing. */
  perform(choice?: typeof Unit | string): void {
    const chosen =
      choice === undefined
        ? { target: this._target, cost: this._cost }
        : this._choices.find(({ target }) =>
            typeof choice === 'string'
              ? typeNameOf(target) === choice
              : target === choice
          );

    if (chosen === undefined) {
      return;
    }

    this.ruleRegistry().process(
      BuyUpgrade,
      this.unit(),
      chosen.target,
      chosen.cost,
      this
    );
  }
}

export default UpgradeUnit;
