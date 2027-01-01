import {
  Musketman,
  Spearman,
  Swordman,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import BuyUpgrade from '@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade';
import CanUpgradeHere from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import Effect from '@civ-clone/core-rule/Effect';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeAllowed from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeAllowed';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { paidUpgradeRules } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';
import { upgradeFor } from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';

const setUp = async () => {
  const game = new Game(),
    world = await new World(
      new FillGenerator(5, 5, Grassland),
      game.rules
    ).build(),
    player = new Player(game.rules),
    treasury = new PlayerTreasury(player, Gold, game.cityBuilds, game.rules),
    warrior = new Warrior(null, player, world.get(2, 2), game.rules);

  game.playerTreasuries.register(treasury);
  game.units.register(warrior);
  warrior.moves().set(1);
  treasury.set(100);

  // Warriors become either of two, and a Musketman is on the list but not open to them yet.
  game.rules.register(
    ...paidUpgradeRules('test', game, {
      Targets: [Spearman, Swordman, Musketman, Warrior],
      canBecome: (unit: Unit, Target: typeof Unit) => Target !== Musketman,
    }),
    new CanUpgradeHere('test:here', new Effect(() => true)),
    new UpgradeCost(
      'test:cost',
      new Effect((unit: Unit, Target: typeof Unit) =>
        Target === Spearman ? 30 : 40
      )
    ),
    new UpgradeTarget('test:target', new Effect(() => Swordman))
  );

  return {
    game,
    treasury,
    warrior,
    offers: (): [string, number][] =>
      warrior
        .actions()
        .filter(
          (action): action is UpgradeUnit & typeof action =>
            action instanceof UpgradeUnit
        )
        .map((action) => [action.target().name, action.cost()]),
  };
};

describe('a choice of upgrades', (): void => {
  it('offers each type the unit can become, and not its own', async (): Promise<void> => {
    const { game, offers, warrior } = await setUp();

    expect(offers()).to.eql([
      ['Spearman', 30],
      ['Swordman', 40],
    ]);

    game.rules.register(
      new UpgradeAllowed(
        'test:allowed',
        new Effect((unit: Unit, Target: typeof Unit) => Target !== Swordman)
      )
    );
    expect(offers()).to.eql([['Spearman', 30]]);

    warrior.moves().set(0);
    expect(offers()).to.eql([]);
  });

  it('takes the price of the one chosen, and refuses any that isn’t open', async (): Promise<void> => {
    const { game, treasury, warrior } = await setUp(),
      buy = (Target: typeof Unit, cost: number): void =>
        void game.rules.process(
          BuyUpgrade,
          warrior,
          Target,
          cost,
          null as unknown as UpgradeUnit
        );

    buy(Musketman, 40);
    buy(Spearman, 40);
    buy(Warrior, 40);
    expect(warrior.sourceClass()).to.equal(Warrior);
    expect(treasury.value()).to.equal(100);

    buy(Spearman, 30);
    expect(warrior.sourceClass()).to.equal(Spearman);
    expect(treasury.value()).to.equal(70);
  });

  it('gives a computer player the one it’s going for', async (): Promise<void> => {
    const { warrior } = await setUp();

    expect(upgradeFor(warrior, Swordman)!.cost()).to.equal(40);
    expect(upgradeFor(warrior, Musketman)).to.equal(null);
    expect(upgradeFor(warrior)!.target()).to.equal(Spearman);
  });
});
