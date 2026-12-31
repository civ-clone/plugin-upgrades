import {
  Automobile,
  BronzeWorking,
  Chivalry,
  Conscription,
  Industrialization,
} from '@civ-clone/civ1-science/Advances';
import {
  Horseman,
  Knight,
  Musketman,
  Spearman,
  Swordman,
  Tank,
  Transport,
  Trireme,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import { TileOwnerRegistry } from '@civ-clone/core-territory/TileOwner';
import TransportManifest from '@civ-clone/core-unit-transport/TransportManifest';
import {
  obsoletedBy,
  requiresAdvance,
} from '@civ-clone/civ1-unit/Requirements';
import register, { paidUpgradeOf, upgradesOn } from '../registerRules';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import City from '@civ-clone/core-city/City';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import World from '@civ-clone/core-world/World';
import buildCost from '@civ-clone/civ1-unit/Rules/City/buildCost';
import civ1Paths from '@civ-clone/upgrades-civ1/paths';
import { expect } from 'chai';
import { pathTargets, stepsAfter } from '../lib/pathTargets';
import { shieldCost, upgradePrice } from '../lib/cost';

const setUp = async () => {
  const game = new Game(),
    world = new World(new FillGenerator(5, 5, Grassland), game.rules);

  await world.build();

  register(game);
  game.requirements.add(null, ...requiresAdvance, ...obsoletedBy);
  game.rules.register(
    ...buildCost(),
    pathTargets('test:unit/upgrade-target', civ1Paths, {
      playerResearchRegistry: game.playerResearch,
      requirementRegistry: game.requirements,
      ruleRegistry: game.rules,
    })
  );

  const player = new Player(game.rules),
    research = new PlayerResearch(player, game.advances, game.rules),
    treasury = new PlayerTreasury(player, Gold, game.cityBuilds, game.rules),
    city = Object.assign(Object.create(City.prototype), {
      destroyed: () => false,
      player: () => player,
      tile: () => world.get(2, 2),
    }) as City;

  game.playerResearch.register(research);
  game.playerTreasuries.register(treasury);
  game.cities.register(city);

  const unit = (
    UnitType: typeof Unit,
    x: number = 2,
    y: number = 2,
    veteran: boolean = false
  ): Unit => {
    const created = new UnitType(null, player, world.get(x, y), game.rules);

    game.units.register(created);
    // As at the start of its turn.
    created.moves().set(1);

    if (veteran) {
      game.unitImprovements.register(new Veteran(created));
    }

    return created;
  };

  return { city, game, player, research, treasury, unit, world };
};

const upgradeOf = (unit: Unit): UpgradeUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof UpgradeUnit) as
    | UpgradeUnit
    | undefined) ?? null;

describe('paid upgrades', (): void => {
  it('price every Civ1 upgrade, steps passed over included, at 0.40 to 0.64 of buying the new unit', (): void => {
    // r²/20 + 2r, for a city that has started on the unit with all r shields still to find.
    const buy = (shields: number): number =>
        Math.floor(shields ** 2 / 20) + 2 * shields,
      game = new Game();

    game.rules.register(...buildCost());

    const ratios = civ1Paths.flatMap(([From]) =>
      stepsAfter(civ1Paths, From).map(
        (To) =>
          upgradePrice(
            shieldCost(From, game.rules),
            shieldCost(To, game.rules)
          ) / buy(shieldCost(To, game.rules))
      )
    );

    expect(Math.min(...ratios)).to.be.at.least(0.4);
    // 0.64 to two places: Warrior to Mechanized Infantry, 145 gold of 225.
    expect(Math.max(...ratios)).to.be.below(0.645);
  });

  it('have no upgrade for the Swordman, which has no newer unit of its role', async (): Promise<void> => {
    const { game, research, unit } = await setUp(),
      swordman = unit(Swordman);

    research.addAdvance(Conscription);

    expect(paidUpgradeOf(game, swordman)).to.equal(null);
  });

  it('price an upgrade in Civ5’s shape, about half of buying the new unit', (): void => {
    // Warrior (10) to Spearman (20), Musketman (30) to Rifleman (30), Knight (40) to Tank (80), each about half of
    //  r²/20 + 2r (60, 105 and 480).
    expect(upgradePrice(10, 20)).to.equal(35);
    expect(upgradePrice(30, 30)).to.equal(50);
    expect(upgradePrice(40, 80)).to.equal(260);
    // Costing less than the old type adds nothing for the difference.
    expect(upgradePrice(80, 40)).to.equal(75);
    expect(upgradePrice(0, 0, { base: 1, rounding: 5 })).to.equal(5);
  });

  it('are offered in or beside one of the player’s cities, once they can build the new type', async (): Promise<void> => {
    const { game, research, unit } = await setUp(),
      inCity = unit(Warrior),
      beside = unit(Warrior, 1, 1),
      away = unit(Warrior, 0, 0);

    expect(upgradeOf(inCity)).null;

    research.addAdvance(BronzeWorking);

    const upgrade = upgradeOf(inCity)!;

    expect(upgrade.target()).to.equal(Spearman);
    expect(upgrade.cost()).to.equal(35);
    expect(upgradeOf(beside)).not.null;
    expect(upgradeOf(away)).null;
    expect(upgradesOn(game, away, away.tile())).false;
  });

  it('take the gold, keep the unit, its veteran status and its damage, and end its turn', async (): Promise<void> => {
    const { game, research, treasury, unit } = await setUp(),
      warrior = unit(Warrior, 2, 2, true);

    research.addAdvance(BronzeWorking);
    treasury.set(100);
    warrior.setDamage(3);

    warrior.action(upgradeOf(warrior)!);

    expect(warrior instanceof Spearman).true;
    expect(treasury.value()).to.equal(65);
    expect(warrior.damage()).to.equal(3);
    expect(
      game.unitImprovements
        .getByUnit(warrior)
        .some((improvement) => improvement instanceof Veteran)
    ).true;
    expect(warrior.moves().value()).to.equal(0);
    expect(warrior.active()).false;
    // No second upgrade this turn: it has no moves left.
    expect(upgradeOf(warrior)).null;
  });

  it('are offered but do nothing when the player can’t pay', async (): Promise<void> => {
    const { research, treasury, unit } = await setUp(),
      warrior = unit(Warrior);

    research.addAdvance(BronzeWorking);
    treasury.set(30);

    const upgrade = upgradeOf(warrior)!;

    expect(upgrade).not.null;

    warrior.action(upgrade);

    expect(warrior instanceof Warrior).true;
    expect(treasury.value()).to.equal(30);
  });

  it('go to the furthest step the player can build, passing over one they can’t build yet', async (): Promise<void> => {
    const { game, research, unit } = await setUp(),
      trireme = unit(Trireme);

    // Industrialization, for the Transport, without Navigation, for the Sail.
    research.addAdvance(Industrialization);

    expect(paidUpgradeOf(game, trireme)!.Target).to.equal(Transport);
  });

  it('are offered, in a game with borders, on any tile the player holds and nowhere else', async (): Promise<void> => {
    const { city, game, research, unit, world } = await setUp(),
      owners = new TileOwnerRegistry(),
      held = unit(Warrior, 0, 0),
      beside = unit(Warrior, 1, 1);

    research.addAdvance(BronzeWorking);
    owners.claim(world.get(2, 2), city);
    owners.claim(world.get(0, 0), city);

    expect(upgradesOn(game, held, held.tile())).true;
    expect(upgradeOf(held)).not.null;
    // Beside the city, but not held: no longer enough once there are borders.
    expect(upgradesOn(game, beside, beside.tile())).false;
    expect(upgradeOf(beside)).null;

    owners.releaseCity(city);
  });

  it('aren’t offered to a unit aboard a ship', async (): Promise<void> => {
    const { game, research, unit } = await setUp(),
      ship = unit(Trireme),
      aboard = unit(Warrior);

    research.addAdvance(BronzeWorking);

    expect(upgradeOf(aboard)).not.null;

    game.transports.register(
      new TransportManifest(ship as never, aboard, aboard.tile())
    );

    expect(upgradeOf(aboard)).null;
  });

  it('are refused for anything but the upgrade on offer, at its price, where it may be bought', async (): Promise<void> => {
    const { game, research, treasury, unit } = await setUp(),
      warrior = unit(Warrior),
      away = unit(Warrior, 0, 0),
      buy = (target: Unit, Target: typeof Unit, cost: number): void =>
        target.action(
          new UpgradeUnit(
            target.tile(),
            target.tile(),
            target,
            Target,
            cost,
            game.rules
          )
        );

    research.addAdvance(BronzeWorking);
    treasury.set(500);

    // Another target than the one on offer.
    buy(warrior, Musketman, 35);
    // Another price.
    buy(warrior, Spearman, 5);
    // Where it can't be bought.
    buy(away, Spearman, 35);

    expect(warrior instanceof Warrior).true;
    expect(away instanceof Warrior).true;
    expect(treasury.value()).to.equal(500);

    // A unit with no moves left.
    warrior.moves().set(0);
    buy(warrior, Spearman, 35);
    warrior.moves().set(1);

    // A unit aboard a ship.
    const ship = unit(Trireme),
      manifest = new TransportManifest(ship as never, warrior, warrior.tile());

    game.transports.register(manifest);
    buy(warrior, Spearman, 35);
    game.transports.unregister(manifest);

    expect(warrior instanceof Warrior).true;
    expect(treasury.value()).to.equal(500);

    buy(warrior, Spearman, 35);

    expect(warrior instanceof Spearman).true;
    expect(treasury.value()).to.equal(465);
  });

  it('pass over a step that is already obsolete, and stop at one not yet known', async (): Promise<void> => {
    const { game, research, unit } = await setUp(),
      horseman = unit(Horseman);

    expect(paidUpgradeOf(game, horseman)).null;

    research.addAdvance(Chivalry);

    expect(paidUpgradeOf(game, horseman)!.Target).to.equal(Knight);

    research.addAdvance(Automobile);

    expect(paidUpgradeOf(game, horseman)!.Target).to.equal(Tank);
  });

  it('are bought by a computer player for units in its cities, while it has the price and its spending reserve (30 gold and 10 a city) to spare', async (): Promise<void> => {
    const { game, player, research, treasury, unit } = await setUp(),
      units = [unit(Warrior), unit(Warrior), unit(Warrior)],
      strategy = game.strategies
        .entries()
        .find((strategy) => strategy instanceof UpgradeUnits)!;

    research.addAdvance(BronzeWorking);
    treasury.set(200);

    expect(strategy.attempt(new AfterTurn(player, player))).true;
    expect(units.filter((unit) => unit instanceof Spearman).length).to.equal(2);
    expect(treasury.value()).to.equal(130);

    // One city: a reserve of 40.
    treasury.set(74);

    expect(strategy.attempt(new AfterTurn(player, player))).false;

    treasury.set(75);

    expect(strategy.attempt(new AfterTurn(player, player))).true;
    expect(treasury.value()).to.equal(40);
  });
});
