import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import { Gunpowder } from '@civ-clone/civ2-science/Advances';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import { expect } from 'chai';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import register from '../registerRules';
import { unitTypes } from '@civ-clone/civ2-unit/lib/unitTable';
import { upgradeTargetRules } from '@civ-clone/civ2-unit/lib/upgrade';
import * as advances from '@civ-clone/civ2-science/Advances';

describe("What Civilization II's units upgrade to, for the Civilopedia", (): void => {
  const game = new Game();

  register(game);

  const said = (Type: typeof Unit): string[] =>
    game.requirements
      .for(Type)
      .filter(({ relation }) => relation === 'upgradesTo')
      .flatMap(({ targets }) =>
        targets.map((Target) => (Target as typeof Unit).name)
      );

  it('says the step, and for the oldest foot defenders the skip to Musketeers too', (): void => {
    const all = Object.fromEntries(
      unitTypes
        .map((Type): [string, string[]] => [Type.name, said(Type)])
        .filter(([, targets]) => targets.length > 0)
    );

    expect(all).to.eql({
      Settlers: ['Engineer'],
      Warrior: ['Pikeman', 'Musketman'],
      Spearman: ['Pikeman', 'Musketman'],
      Archer: ['Musketman'],
      Swordman: ['Musketman'],
      Pikeman: ['Musketman'],
      Musketman: ['Rifleman'],
      Horseman: ['Knight'],
      Chariot: ['Elephant'],
      Elephant: ['Crusader'],
      Crusader: ['Dragoon'],
      Knight: ['Dragoon'],
      Dragoon: ['Cavalry'],
      Cavalry: ['Tank'],
      Catapult: ['Cannon'],
      Cannon: ['Artillery'],
      Artillery: ['Howitzer'],
      Fighter: ['StealthFighter'],
      Bomber: ['StealthBomber'],
      Trireme: ['Sail'],
      Sail: ['Galleon'],
      Galleon: ['Transport'],
      Ironclad: ['Destroyer'],
      Cruiser: ['MissileCruiser'],
      Diplomat: ['Spy'],
      Caravan: ['Freight'],
    });
  });

  it('says one of them, where there are two', (): void =>
    expect(
      game.requirements
        .for(unitTypes.find(({ name }) => name === 'Warrior')!)
        .filter(({ relation }) => relation === 'upgradesTo')
        .map(({ mode }) => mode)
    ).to.eql(['any']));

  it('is in the default game once the package is loaded', (): void =>
    expect(
      defaultGame.requirements
        .entries()
        .filter(({ relation }) => relation === 'upgradesTo')
    ).to.have.lengthOf(26));

  // The game's own rule, asked for a real player with and without Gunpowder, never gives a unit the page leaves out.
  it('is what the rule itself answers', (): void => {
    [false, true].forEach((gunpowder) => {
      const player = new Player(game.rules),
        research = new PlayerResearch(player, game.advances, game.rules);

      game.playerResearch.register(research);
      (Object.values(advances) as (typeof Advance)[])
        .filter((AdvanceType) => gunpowder || AdvanceType !== Gunpowder)
        .forEach((AdvanceType) => research.addAdvance(AdvanceType));

      const [rule] = upgradeTargetRules({
        playerResearchRegistry: game.playerResearch,
        ruleRegistry: game.rules,
      }) as UpgradeTarget[];

      unitTypes.forEach((Type) => {
        const unit = {
            sourceClass: () => Type,
            player: () => player,
          } as unknown as Unit,
          Target = rule!.process(unit) as typeof Unit | null;

        if (Target !== null && Target !== Type) {
          expect(said(Type), Type.name).to.include(Target.name);
        }
      });
    });
  });
});
