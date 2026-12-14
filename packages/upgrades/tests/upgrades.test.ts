import {
  Automobile,
  BronzeWorking,
  Chivalry,
} from '@civ-clone/civ1-science/Advances';
import {
  Horseman,
  Knight,
  Spearman,
  Tank,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import {
  obsoletedBy,
  requiresAdvance,
} from '@civ-clone/civ1-unit/Requirements';
import register, { paidUpgradeOf, upgradesOn } from '../registerRules';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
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
import UpgradeUnits from '../Strategies/UpgradeUnits';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import World from '@civ-clone/core-world/World';
import buildCost from '@civ-clone/civ1-unit/Rules/City/buildCost';
import civ1Paths from '@civ-clone/upgrades-civ1/paths';
import { expect } from 'chai';
import { pathTargets } from '../lib/pathTargets';
import { upgradePrice } from '../lib/cost';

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

  return { game, player, research, treasury, unit, world };
};

const upgradeOf = (unit: Unit): UpgradeUnit | null =>
  (unit
    .actions(unit.tile())
    .find((action): boolean => action instanceof UpgradeUnit) as
    | UpgradeUnit
    | undefined) ?? null;

describe('paid upgrades', (): void => {
  it('price an upgrade in Civ5’s shape, about half of buying the new unit', (): void => {
    // Warrior (10) to Spearman (20), Musketman (30) to Rifleman (30), Knight (40) to Tank (80).
    expect(upgradePrice(10, 20)).to.equal(110);
    expect(upgradePrice(30, 30)).to.equal(80);
    expect(upgradePrice(40, 80)).to.equal(200);
    expect(upgradePrice(80, 40)).to.equal(80);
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
    expect(upgrade.cost()).to.equal(110);
    expect(upgradeOf(beside)).not.null;
    expect(upgradeOf(away)).null;
    expect(upgradesOn(game, away, away.tile())).false;
  });

  it('take the gold, keep the unit, its veteran status and its damage, and end its turn', async (): Promise<void> => {
    const { game, research, treasury, unit } = await setUp(),
      warrior = unit(Warrior, 2, 2, true);

    research.addAdvance(BronzeWorking);
    treasury.set(200);
    warrior.setDamage(3);

    warrior.action(upgradeOf(warrior)!);

    expect(warrior instanceof Spearman).true;
    expect(treasury.value()).to.equal(90);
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
    treasury.set(50);

    const upgrade = upgradeOf(warrior)!;

    expect(upgrade).not.null;

    warrior.action(upgrade);

    expect(warrior instanceof Warrior).true;
    expect(treasury.value()).to.equal(50);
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

  it('are bought by a computer player for units in its cities, while it has the price and some to spare', async (): Promise<void> => {
    const { game, player, research, treasury, unit } = await setUp(),
      units = [unit(Warrior), unit(Warrior), unit(Warrior)],
      strategy = game.strategies
        .entries()
        .find((strategy) => strategy instanceof UpgradeUnits)!;

    research.addAdvance(BronzeWorking);
    treasury.set(400);

    expect(strategy.attempt(new BeforeTurn(player, player))).true;
    expect(units.filter((unit) => unit instanceof Spearman).length).to.equal(2);
    expect(treasury.value()).to.equal(180);

    treasury.set(134);

    expect(strategy.attempt(new BeforeTurn(player, player))).false;

    treasury.set(135);

    expect(strategy.attempt(new BeforeTurn(player, player))).true;
    expect(treasury.value()).to.equal(25);
  });
});
