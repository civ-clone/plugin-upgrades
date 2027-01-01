import {
  Musketman,
  Spearman,
  Swordman,
  Trireme,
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
import TransportManifest from '@civ-clone/core-unit-transport/TransportManifest';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeAllowed from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeAllowed';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { paidUpgradeRules } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';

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
    offer: (): UpgradeUnit | undefined =>
      warrior
        .actions()
        .find((action) => action instanceof UpgradeUnit) as unknown as
        | UpgradeUnit
        | undefined,
  };
};

const named = (action?: UpgradeUnit): [string, number][] =>
  (action?.choices() ?? []).map(({ target, cost }) => [target.name, cost]);

describe('a choice of upgrades', (): void => {
  it('offers each type the unit can become, but not its own, in one action', async (): Promise<void> => {
    const { game, offer, warrior } = await setUp();

    expect(named(offer())).to.eql([
      ['Spearman', 30],
      ['Swordman', 40],
    ]);
    // Which it is if nobody says: what the rules go for.
    expect(offer()!.target()).to.equal(Swordman);
    expect(
      warrior.actions().filter((action) => action instanceof UpgradeUnit).length
    ).to.equal(1);
    expect(named(offer()!.forUnit(warrior) as unknown as UpgradeUnit)).to.eql(
      named(offer())
    );

    game.rules.register(
      new UpgradeAllowed(
        'test:allowed',
        new Effect((unit: Unit, Target: typeof Unit) => Target !== Swordman)
      )
    );
    expect(named(offer())).to.eql([['Spearman', 30]]);
    expect(offer()!.target()).to.equal(Spearman);

    warrior.moves().set(0);
    expect(offer()).to.equal(undefined);
  });

  it('isn’t offered where it can’t be done, or aboard a ship', async (): Promise<void> => {
    const { game, offer, warrior } = await setUp(),
      manifest = new TransportManifest(
        new Trireme(
          null,
          warrior.player(),
          warrior.tile(),
          game.rules
        ) as never,
        warrior,
        warrior.tile()
      );

    game.transports.register(manifest);
    expect(offer()).to.equal(undefined);
    game.transports.unregister(manifest);
    expect(offer()).not.to.equal(undefined);

    game.rules.register(
      new CanUpgradeHere('test:nowhere', new Effect(() => false))
    );
    expect(offer()).to.equal(undefined);
  });

  it('buys the one chosen, by its type or its name, at its price', async (): Promise<void> => {
    for (const choice of [Spearman, 'Spearman']) {
      const { offer, treasury, warrior } = await setUp();

      offer()!.perform(choice);
      expect(warrior.sourceClass()).to.equal(Spearman);
      expect(treasury.value()).to.equal(70);
      expect(warrior.moves().value()).to.equal(0);
    }

    const { offer, treasury, warrior } = await setUp();

    offer()!.perform();
    expect(warrior.sourceClass()).to.equal(Swordman);
    expect(treasury.value()).to.equal(60);
  });

  it('buys nothing that isn’t open, or that can’t be paid for', async (): Promise<void> => {
    const { game, offer, treasury, warrior } = await setUp(),
      buy = (Target: typeof Unit, cost: number): void =>
        void game.rules.process(
          BuyUpgrade,
          warrior,
          Target,
          cost,
          null as unknown as UpgradeUnit
        );

    offer()!.perform(Musketman);
    offer()!.perform('Warrior');
    buy(Musketman, 40);
    buy(Spearman, 40);
    buy(Warrior, 40);
    treasury.set(29);
    offer()!.perform(Spearman);
    expect(warrior.sourceClass()).to.equal(Warrior);
    expect(treasury.value()).to.equal(29);
  });

  it('tells a client what there is to choose from, where there’s a choice', async (): Promise<void> => {
    const { game, offer, warrior } = await setUp(),
      alone = new UpgradeUnit(
        warrior.tile(),
        warrior.tile(),
        warrior,
        Spearman,
        30,
        game.rules
      );

    expect(offer()!.keys()).to.include('choices');
    expect(JSON.stringify(offer()!.toPlainObject())).to.contain('Swordman');
    expect(alone.keys()).not.to.include('choices');
  });
});
