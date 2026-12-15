import {
  Chivalry,
  Feudalism,
  Leadership,
  Polytheism,
} from '@civ-clone/civ2-science/Advances';
import {
  Chariot,
  Dragoon,
  Elephant,
  Knight,
  Musketman,
  Pikeman,
  Spearman,
  Warrior,
} from '@civ-clone/civ2-unit/Units';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Complete from '@civ-clone/core-science/Rules/Complete';
import { Engine } from '@civ-clone/core-engine/Engine';
import FillGenerator from '@civ-clone/simple-world-generator/tests/lib/FillGenerator';
import Fortified from '@civ-clone/base-unit-improvement-fortified/UnitImprovements/Fortified';
import { Game } from '@civ-clone/core-game';
import { Grassland } from '@civ-clone/civ2-world/Terrains';
import { LeonardosWorkshop } from '@civ-clone/civ2-wonder/Wonders';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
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
import roles from '@civ-clone/civ2-unit/Rules/Unit/roles';
import unitYield from '@civ-clone/civ2-unit/Rules/Unit/yield';

// What Leonardo's Workshop does today, pinned so that moving it onto a newer base-unit-upgrade can be shown to change
//  nothing: which rules run when and in what order, what an upgraded unit keeps and loses, and what a client is told.
describe("Leonardo's Workshop, pinned", (): void => {
  const setUp = async () => {
    const engine = new Engine(),
      game = new Game({ engine }),
      world = new World(new FillGenerator(5, 5, Grassland), game.rules);

    await world.build();

    register(game);
    // civ2-unit's roles, which the upgrade table reads, and its yields, for each type's movement.
    game.rules.register(
      ...roles(),
      ...unitYield(game.unitImprovements, game.rules, game.transports)
    );

    const players = [0, 1].map((): Player => {
        const player = new Player(game.rules);

        game.playerResearch.register(
          new PlayerResearch(player, game.advances, game.rules)
        );

        return player;
      }),
      research = (player: Player): PlayerResearch =>
        game.playerResearch.getByPlayer(player),
      city = Object.assign(Object.create(City.prototype), {
        destroyed: () => false,
        player: () => players[0],
        tile: () => world.get(2, 2),
      }) as City,
      isVeteran = (unit: Unit): boolean =>
        game.unitImprovements
          .getByUnit(unit)
          .some((improvement) => improvement instanceof Veteran),
      // Each event as a client sees it, with whether the unit was still a veteran when it was told.
      events: [Unit, typeof Unit, typeof Unit, boolean][] = [],
      unit = (UnitType: typeof Unit, player: Player = players[0]): Unit => {
        const created = new UnitType(null, player, world.get(1, 1), game.rules);

        game.units.register(created);
        created.moves().set(created.movement());

        return created;
      },
      complete = (): void => {
        game.rules.process(
          BuildingComplete,
          { city: () => city } as unknown as CityBuild,
          new LeonardosWorkshop(city)
        );
      };

    engine.on('unit:upgraded', (...args: unknown[]): void => {
      const [upgraded, from, to] = args as [Unit, typeof Unit, typeof Unit];

      events.push([upgraded, from, to, isVeteran(upgraded)]);
    });

    return {
      game,
      players,
      research,
      unit,
      isVeteran,
      complete,
      events,
    };
  };

  const ids = (rules: Rule[]): (string | null)[] =>
    rules.map((rule: Rule): string | null => rule.id());

  it('registers its triggers in the same places among their neighbours as Civ2’s own did', async (): Promise<void> => {
    const { game } = await setUp();

    expect(ids(game.rules.get(Complete)).slice(0, 3)).to.deep.equal([
      'leonardos-workshop:player/research-complete/leonardos-workshop',
      // base-wonder's Great Library rule.
      'civ2-wonder:player/research-complete/great-library',
      'civ2-wonder:wonder/obsolete/HangingGardens',
    ]);
    expect(
      ids(game.rules.get(BuildingComplete)).filter(
        (id: string | null): boolean =>
          /^(civ2-wonder|leonardos-workshop):city\/building-complete\//.test(
            id ?? ''
          )
      )
    ).to.deep.equal([
      'civ2-wonder:city/building-complete/darwins-voyage',
      'leonardos-workshop:city/building-complete/leonardos-workshop',
      'civ2-wonder:city/building-complete/apollo-program',
      // civ2-wonder 0.1.11 names the civilizations a player now knows of through these two.
      'civ2-wonder:city/building-complete/marco-polos-embassy',
      'civ2-wonder:city/building-complete/united-nations',
      'civ2-wonder:city/building-complete/eiffel-tower',
      'civ2-wonder:city/building-complete/manhattan-project',
    ]);
    expect(
      ids(game.rules.get(Captured)).filter((id: string | null): boolean =>
        /^(civ2-wonder|leonardos-workshop):city\/captured\//.test(id ?? '')
      )
    ).to.deep.equal([
      'leonardos-workshop:city/captured/leonardos-workshop',
      'civ2-wonder:city/captured/eiffel-tower',
    ]);

    const described = game.rules
      .getById(
        'leonardos-workshop:player/research-complete/leonardos-workshop'
      )!
      .descriptions();

    expect(described).to.deep.equal([
      { type: 'unit_upgrade', subject: LeonardosWorkshop, scope: 'player' },
    ]);
  });

  it('tells a client once per unit, in registry order, after veteran status is gone', async (): Promise<void> => {
    const { game, players, research, unit, isVeteran, complete, events } =
        await setUp(),
      first = unit(Spearman),
      musketeers = unit(Musketman),
      second = unit(Warrior),
      rivals = unit(Spearman, players[1]);

    game.unitImprovements.register(
      new Veteran(first),
      new Veteran(second),
      new Veteran(musketeers)
    );
    research(players[0]).addAdvance(Feudalism);
    research(players[1]).addAdvance(Feudalism);

    complete();

    expect(events).to.deep.equal([
      [first, Spearman, Pikeman, false],
      [second, Warrior, Pikeman, false],
    ]);
    expect(isVeteran(first)).false;
    expect(isVeteran(musketeers)).true;
    expect(rivals).to.be.instanceOf(Spearman);

    // Nothing more to upgrade: the next advance tells nobody anything.
    research(players[0]).addAdvance(Chivalry);

    expect(events.length).to.equal(2);
  });

  it('keeps the unit itself, its fortification, its damage and the moves it has spent', async (): Promise<void> => {
    const { game, players, research, unit, complete } = await setUp(),
      knights = unit(Knight),
      chariot = unit(Chariot),
      id = knights.id(),
      tile = knights.tile(),
      fortified = new Fortified(knights);

    game.unitImprovements.register(fortified);
    knights.setDamage(3);
    // Knights and Dragoons both move 2: one spent leaves one.
    expect(knights.movement().value()).to.equal(2);
    knights.moves().set(1);
    // Chariots and Elephants both move 2 in the table: one spent leaves one.
    chariot.moves().set(1);

    complete();
    research(players[0]).addAdvance(Leadership);
    research(players[0]).addAdvance(Polytheism);

    expect(knights).to.be.instanceOf(Dragoon);
    expect(knights.id()).to.equal(id);
    expect(knights.tile() === tile).true;
    expect(knights.damage()).to.equal(3);
    expect(knights.moves().value()).to.equal(1);
    expect(game.unitImprovements.getByUnit(knights)).to.deep.equal([fortified]);
    expect(game.units.getByPlayer(players[0]).includes(knights)).true;
    expect(chariot).to.be.instanceOf(Elephant);
    expect(chariot.moves().value()).to.equal(1);
  });
});
