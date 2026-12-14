import { LeonardosWorkshop } from '@civ-clone/base-leonardos-workshop/leonardosWorkshop';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { expect } from 'chai';

// The package as the plugin loader imports it: for its side effect on the default game.
describe('leonardos-workshop, as the plugin loader imports it', (): void => {
  const leonardos = (): number =>
      defaultGame.availableCityBuildItems
        .entries()
        .filter((Item: unknown): boolean => Item === LeonardosWorkshop).length,
    rules = (): number =>
      defaultGame.rules
        .entries()
        .filter((rule): boolean =>
          (rule.id() ?? '').startsWith('leonardos-workshop:')
        ).length;

  it('adds Leonardo’s Workshop and its rules to the game, once, however often it is loaded', (): void => {
    const entry = require.resolve('../index');

    require(entry);

    const added = rules();

    expect(leonardos()).to.equal(1);
    expect(added).to.be.greaterThan(0);

    // Loaded again, as it would be after a set that already has it: nothing more is added.
    delete require.cache[entry];
    require(entry);

    expect(leonardos()).to.equal(1);
    expect(rules()).to.equal(added);
  });
});
