import { Pikeman, Spearman } from '@civ-clone/civ2-unit/Units';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Engine } from '@civ-clone/core-engine/Engine';
import { Feudalism } from '@civ-clone/civ2-science/Advances';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import { Game } from '@civ-clone/core-game';
import { Grassland } from '@civ-clone/civ2-world/Terrains';
import { LeonardosWorkshop } from '@civ-clone/civ2-wonder/Wonders';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Unit from '@civ-clone/core-unit/Unit';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { Game as CoreGame } from '@civ-clone/core-game';
import { register as registerLeonardo } from '../leonardosWorkshop';
import leonardosWorkshopOptions from '@civ-clone/leonardos-workshop/options';
import registerCiv2Wonder from '@civ-clone/civ2-wonder/registerRules';
import { upgradeTargetRules } from '@civ-clone/civ2-unit/lib/upgrade';

// Civ2's Wonders, then Leonardo's Workshop as the leonardos-workshop plugin adds it to a Civ2 game.
const register = (game: CoreGame): void => {
  registerCiv2Wonder(game);
  // What a unit upgrades to: civ2-unit's table, as a Civ2 game has it.
  game.rules.register(
    ...upgradeTargetRules({
      playerResearchRegistry: game.playerResearch,
      ruleRegistry: game.rules,
      transportRegistry: game.transports,
      unitRegistry: game.units,
    })
  );
  registerLeonardo(game, leonardosWorkshopOptions);
};
import { registerUpgradedEmit } from '@civ-clone/base-unit-upgrade/lib/upgradedRules';
import roles from '@civ-clone/civ2-unit/Rules/Unit/roles';
import { upgradeUnit } from '@civ-clone/base-unit-upgrade/lib/upgradeUnits';

// Leonardo's Workshop gives its upgrades a cause, so that what it takes away (veteran status) is its own, and anything
//  else that upgrades units in a Civilization II game (a paid upgrade, say) shares the one `unit:upgraded`.
describe("the cause of Leonardo's Workshop's upgrades", (): void => {
  const setUp = async () => {
    const engine = new Engine(),
      game = new Game({ engine }),
      world = new World(new FillGenerator(5, 5, Grassland), game.rules);

    await world.build();

    register(game);
    game.rules.register(...roles());

    const player = new Player(game.rules),
      research = new PlayerResearch(player, game.advances, game.rules),
      city = Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        player: () => player,
        tile: () => world.get(2, 2),
      }) as City,
      events: unknown[][] = [],
      veteran = (UnitType: typeof Unit): Unit => {
        const unit = new UnitType(null, player, world.get(1, 1), game.rules);

        game.units.register(unit);
        game.unitImprovements.register(new Veteran(unit));

        return unit;
      },
      isVeteran = (unit: Unit): boolean =>
        game.unitImprovements
          .getByUnit(unit)
          .some((improvement) => improvement instanceof Veteran);

    game.playerResearch.register(research);
    engine.on('unit:upgraded', (...args: unknown[]) => events.push(args));

    return { city, events, game, isVeteran, research, veteran };
  };

  it('emits the Wonder as the cause, once a unit, under its own rule id', async (): Promise<void> => {
    const { city, events, game, research, veteran } = await setUp(),
      spearman = veteran(Spearman);

    research.addAdvance(Feudalism);
    game.rules.process(
      BuildingComplete,
      { city: () => city } as unknown as CityBuild,
      new LeonardosWorkshop(city)
    );

    expect(events).to.deep.equal([
      [
        spearman,
        Spearman,
        Pikeman,
        { kind: 'wonder', Wonder: LeonardosWorkshop },
      ],
    ]);
    expect(
      game.rules.get(Upgraded).map((rule: Upgraded) => rule.id())
    ).to.deep.equal([
      'leonardos-workshop:unit/upgraded/lose-improvements',
      'leonardos-workshop:unit/upgraded/emit',
    ]);
  });

  it('keeps veteran status for an upgrade with another cause, and an add-on asking for the emitter adds none', async (): Promise<void> => {
    const { events, game, isVeteran, veteran } = await setUp(),
      spearman = veteran(Spearman);

    expect(registerUpgradedEmit(game.rules, game.engine)).to.false;

    upgradeUnit(
      spearman,
      Pikeman,
      { kind: 'paid', cost: 10 },
      { ruleRegistry: game.rules }
    );

    expect(spearman).to.be.instanceOf(Pikeman);
    expect(isVeteran(spearman)).to.true;
    expect(events).to.deep.equal([
      [spearman, Spearman, Pikeman, { kind: 'paid', cost: 10 }],
    ]);
  });
});
