import { BronzeWorking, Feudalism } from '@civ-clone/civ2-science/Advances';
import { Pikeman, Warrior } from '@civ-clone/civ2-unit/Units';
import register, { paidUpgradeOf } from '../registerRules';
import City from '@civ-clone/core-city/City';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import { Grassland } from '@civ-clone/civ2-world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import World from '@civ-clone/core-world/World';
import buildCost from '@civ-clone/civ2-unit/Rules/City/buildCost';
import { expect } from 'chai';
import roles from '@civ-clone/civ2-unit/Rules/Unit/roles';
import { upgradeTargetRules } from '@civ-clone/civ2-unit/lib/upgrade';

// Paid upgrades in a Civ2 game follow Civ2's own table (civ2-unit's `UpgradeTarget` rules): a unit upgrades once its
//  type is obsolete for its player, to what Leonardo's Workshop would make it.
describe('Paid upgrades in a Civ2 game', (): void => {
  const setUp = async () => {
    const game = new Game(),
      world = new World(new FillGenerator(5, 5, Grassland), game.rules);

    await world.build();

    register(game);
    game.rules.register(
      ...buildCost(),
      ...roles(),
      ...upgradeTargetRules({
        playerResearchRegistry: game.playerResearch,
        ruleRegistry: game.rules,
        transportRegistry: game.transports,
        unitRegistry: game.units,
      })
    );

    const player = new Player(game.rules),
      research = new PlayerResearch(player, game.advances, game.rules),
      city = Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        player: () => player,
        tile: () => world.get(2, 2),
      }) as City;

    game.playerResearch.register(research);
    game.cities.register(city);

    const warrior = new Warrior(null, player, world.get(2, 2), game.rules);

    game.units.register(warrior);

    return { game, research, warrior };
  };

  it('offer none until the unit is obsolete, then its successor, at a price', async (): Promise<void> => {
    const { game, research, warrior } = await setUp();

    research.addAdvance(BronzeWorking);

    expect(paidUpgradeOf(game, warrior)).to.equal(null);

    research.addAdvance(Feudalism);

    const upgrade = paidUpgradeOf(game, warrior);

    expect(upgrade?.Target).to.equal(Pikeman);
    expect(upgrade?.cost).to.be.greaterThan(0);
  });
});
