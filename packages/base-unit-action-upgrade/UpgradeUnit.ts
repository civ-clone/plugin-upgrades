import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import BuyUpgrade from './Rules/BuyUpgrade';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A unit's player pays `cost()` gold for it to become a `target()`, where it stands. What paying does is up to the
 *  `BuyUpgrade` rules: an add-on's spends the gold and upgrades the unit, and says what the unit keeps. A client is sent
 *  `cost` and `target`, so it can say what the upgrade costs and what the unit becomes.
 */
export class UpgradeUnit extends Action {
  private _cost: number;
  private _target: typeof Unit;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    target: typeof Unit,
    cost: number,
    ruleRegistry: RuleRegistry = ruleRegistryInstance
  ) {
    super(from, to, unit, ruleRegistry);

    this._cost = cost;
    this._target = target;

    this.addKey('cost', 'target');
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
      this.ruleRegistry()
    ) as unknown as Action;
  }

  perform(): void {
    this.ruleRegistry().process(
      BuyUpgrade,
      this.unit(),
      this._target,
      this._cost,
      this
    );
  }
}

export default UpgradeUnit;
