import {
  BronzeWorking,
  Gunpowder,
  Industrialization,
  Magnetism,
  Navigation,
} from '@civ-clone/civ1-science/Advances';
import {
  Musketman,
  Sail,
  Spearman,
  Swordman,
  Transport,
  Trireme,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import {
  LeonardosWorkshop,
  register as registerLeonardo,
} from '@civ-clone/base-leonardos-workshop/leonardosWorkshop';
import {
  obsoletedBy,
  requiresAdvance,
} from '@civ-clone/civ1-unit/Requirements';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Engine } from '@civ-clone/core-engine/Engine';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import { Grassland } from '@civ-clone/civ1-world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import buildCost from '@civ-clone/civ1-unit/Rules/City/buildCost';
import { expect } from 'chai';
import leonardosWorkshopOptions from '@civ-clone/leonardos-workshop/options';
import { paidUpgradeOf } from '@civ-clone/upgrades/registerRules';
import registerCiv1 from '../registerRules';
import registerUpgrades from '@civ-clone/upgrades/registerRules';

// Leonardo's Workshop in a Civ1 game with Upgrades: as Civilization II's, only a unit obsolete for its owner, one step
//  along its path, while a paid upgrade goes to the furthest unit the player can build.
describe("Leonardo's Workshop in a Civ1 game", (): void => {
  const setUp = async () => {
    const engine = new Engine(),
      game = new Game({ engine }),
      world = new World(new FillGenerator(5, 5, Grassland), game.rules);

    await world.build();

    registerUpgrades(game);
    registerCiv1(game);
    registerLeonardo(game, leonardosWorkshopOptions);
    game.requirements.add(null, ...requiresAdvance, ...obsoletedBy);
    game.rules.register(...buildCost());

    const player = new Player(game.rules),
      research = new PlayerResearch(player, game.advances, game.rules),
      city = Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        player: () => player,
        tile: () => world.get(2, 2),
      }) as City;

    game.playerResearch.register(research);
    game.cities.register(city);

    const unit = (UnitType: typeof Unit): Unit => {
        const created = new UnitType(null, player, world.get(2, 2), game.rules);

        game.units.register(created);

        return created;
      },
      complete = (): void => {
        const wonder = new LeonardosWorkshop(city);

        game.wonders.register(wonder);
        game.rules.process(
          BuildingComplete,
          { city: () => city } as unknown as CityBuild,
          wonder
        );
      };

    return { game, research, unit, complete };
  };

  it('leaves a unit that isn’t obsolete, though a paid upgrade is offered for it', async (): Promise<void> => {
    const { game, research, unit, complete } = await setUp(),
      warrior = unit(Warrior);

    research.addAdvance(BronzeWorking);

    expect(paidUpgradeOf(game, warrior)!.Target).to.equal(Spearman);

    complete();

    expect(warrior instanceof Warrior).true;
    expect(warrior instanceof Spearman).false;
  });

  it('takes an obsolete unit to the first step along its path that isn’t obsolete too, not to the furthest', async (): Promise<void> => {
    const { game, research, unit, complete } = await setUp(),
      warrior = unit(Warrior),
      trireme = unit(Trireme);

    complete();

    research.addAdvance(BronzeWorking);

    expect(warrior instanceof Warrior).true;

    // Gunpowder makes the Warrior obsolete, and the Spearman too: a Musketman, not an obsolete Spearman.
    research.addAdvance(Gunpowder);

    expect(warrior instanceof Musketman).true;

    // With Industrialization known first, a paid upgrade would take a Trireme to a Transport.
    research.addAdvance(Industrialization);

    expect(paidUpgradeOf(game, trireme)!.Target).to.equal(Transport);
    expect(trireme instanceof Trireme).true;

    // Navigation makes the Trireme obsolete: a Sail, the first step that isn't, and not the Transport further on.
    research.addAdvance(Navigation);

    expect(trireme instanceof Sail).true;
    expect(trireme instanceof Transport).false;

    // Magnetism makes the Sail obsolete: now a Transport.
    research.addAdvance(Magnetism);

    expect(trireme instanceof Transport).true;
  });

  it('never upgrades the Swordman, which has no newer unit of its role', async (): Promise<void> => {
    const { game, research, unit, complete } = await setUp(),
      swordman = unit(Swordman);

    complete();
    research.addAdvance(BronzeWorking);
    research.addAdvance(Gunpowder);

    expect(paidUpgradeOf(game, swordman)).to.equal(null);
    expect(swordman instanceof Swordman).true;
  });
});
