// One game, as a worker plays it, for `run.js`: a set with Upgrades installed, through the worker's own receivers as
//  the page drives them. Each scenario is a process of its own, as each game is a worker: plugins can't be unloaded.
//
//   plain <file>         the add-on installed and not ticked: play, save
//   ticked <file>        ticked: play, save
//   load <file>          load <file>, play on, report
//   load-missing <file>  load <file> in a worker that doesn't have the add-on
//
// UPGRADES_SET names the set (the default set otherwise), and UPGRADES_TURNS how many turns to play.
import { readFileSync, writeFileSync } from 'fs';
import Game from '@civ-clone/ui-worker-client/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { instance as engine } from '@civ-clone/core-engine/Engine';
import pluginSets from 'web-renderer/src/js/pluginSets';
import { pluginsFrom } from '@civ-clone/ui-worker-client/Plugins';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

const [scenario, file] = process.argv.slice(2) as [string, string],
  TURNS = Number(process.env.UPGRADES_TURNS ?? 100),
  SET = process.env.UPGRADES_SET ?? pluginSets.default,
  // The turn the first player is given Leonardo's Workshop on, as soon as they have a city: no computer player builds
  //  it in a short game on a small map, so its upgrades where it's built would go untried.
  LEONARDO_TURN = Number(process.env.UPGRADES_LEONARDO_TURN ?? 10);

let turns = 0,
  // Who was given Leonardo's Workshop, and when.
  forced: string | null = null,
  // The player given it, whose purchases follow from the advances that came with it, and are told apart.
  forcedPlayer: string | null = null;

engine.on('turn:start', (): void => {
  turns++;
});

// What each paid upgrade did, as it was bought.
const paid: {
    turn: number;
    player: string;
    // The reserve the player keeps after a purchase, for the cities they had when they made it.
    reserve: number;
    unit: string;
    from: string;
    to: string;
    cost: number;
    goldBefore: number;
    goldAfter: number;
    sameUnit: boolean;
    veteranKept: boolean;
    damageKept: boolean;
    movesAfter: number;
    where: boolean;
  }[] = [],
  // Upgrades Leonardo's Workshop made, by `unit:upgraded`'s cause.
  causes: { [kind: string]: number } = {},
  // Treasuries seen below 0, as each turn starts.
  belowZero: string[] = [],
  // What the players had on offer as each of their turns started, summed over the game: units in their cities, those
  //  of them with a paid upgrade they could buy there, those offered the action, those they could pay for and keep what they keep,
  //  and the most gold any had; with the units the add-on's target rules upgrade at all, the most advances any
  //  player knew, and the types in cities, by name.
  offers = {
    inCities: 0,
    targets: 0,
    mostAdvances: 0,
    types: {} as { [name: string]: number },
    upgradable: 0,
    offered: 0,
    affordable: 0,
    mostGold: 0,
  };

engine.on('unit:upgraded', (...args: any[]): void => {
  const cause = args[3];
  const kind =
    cause?.kind === 'wonder'
      ? `wonder:${typeNameOf(cause.Wonder)}`
      : cause?.kind ?? 'none';

  causes[kind] = (causes[kind] ?? 0) + 1;
});

// Watches what the add-on does, once it is in the game: importing it any sooner would put its rules in a game that
//  doesn't have it.
const watch = async (): Promise<void> => {
  const { default: UpgradeUnit } = await import(
      '@civ-clone/base-unit-action-upgrade/UpgradeUnit'
    ),
    { goldOf, paidUpgradeOf, upgradeFor, upgradesOn, aiUpgradeReserve } =
      await import('@civ-clone/upgrades'),
    { default: Veteran } = await import(
      '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran'
    ),
    { default: TurnStart } = await import(
      '@civ-clone/core-player/Rules/TurnStart'
    ),
    { default: Effect } = await import('@civ-clone/core-rule/Effect'),
    { upgradeTargetOf } = await import(
      '@civ-clone/base-unit-upgrade/lib/upgradeTargets'
    ),
    perform = UpgradeUnit.prototype.perform;

  // Leonardo's Workshop built in the first city of the first player who has one, once `LEONARDO_TURN` has come, as a
  //  city builds it: its advance, and its cost put into the build, which then completes. With the advances that make
  //  the first units obsolete and a Warrior in the city, so that it has one to upgrade there and then.
  const forceLeonardo = (player: any): void => {
    const Wonder = defaultGame.availableCityBuildItems
        .entries()
        .find((Item: any) => typeNameOf(Item) === 'LeonardosWorkshop'),
      [city] = defaultGame.cities.getByPlayer(player);

    if (
      forced !== null ||
      turns < LEONARDO_TURN ||
      Wonder === undefined ||
      city === undefined
    ) {
      return;
    }

    const research = defaultGame.playerResearch.getByPlayer(player),
      cityBuild = defaultGame.cityBuilds.getByCity(city);

    defaultGame.advances
      .entries()
      .filter((Advance: any) =>
        ['Invention', 'BronzeWorking', 'Gunpowder', 'Feudalism'].includes(
          typeNameOf(Advance)
        )
      )
      .forEach((Advance: any) => research.addAdvance(Advance));

    // And a Warrior in the city, which those advances make obsolete, whatever the player has kept of their first
    //  units.
    const Warrior = defaultGame.availableCityBuildItems
      .entries()
      .find((Item: any) => typeNameOf(Item) === 'Warrior') as any;

    if (Warrior !== undefined) {
      defaultGame.units.register(
        new Warrior(city, player, city.tile(), defaultGame.rules)
      );
    }

    cityBuild.build(Wonder as never);
    cityBuild.progress().add(cityBuild.cost().value(), 'upgrades-integration');
    cityBuild.check();

    forced = `${player.id()}@${turns}`;
    forcedPlayer = String(player.id());
  };

  defaultGame.rules.register(
    new TurnStart(
      'upgrades-integration:player/turn-start/treasury',
      new Effect((player: any): void => {
        forceLeonardo(player);

        const treasury = goldOf(defaultGame.playerTreasuries, player);

        if (treasury !== null && treasury.value() < 0) {
          belowZero.push(`${player.id()}@${turns}: ${treasury.value()}`);
        }

        const gold = treasury?.value() ?? 0;

        offers.mostGold = Math.max(offers.mostGold, gold);
        offers.mostAdvances = Math.max(
          offers.mostAdvances,
          defaultGame.playerResearch.getByPlayer(player).complete().length
        );

        defaultGame.cities
          .getByPlayer(player)
          .flatMap((city: any) => defaultGame.units.getByTile(city.tile()))
          .filter((unit: any) => unit.player() === player)
          .forEach((unit: any) => {
            const upgrade = paidUpgradeOf(defaultGame, unit),
              action = upgradeFor(unit);

            const Target = upgradeTargetOf(unit, defaultGame.rules),
              name = typeNameOf(unit.constructor);

            offers.inCities++;
            offers.targets +=
              Target !== null && Target !== unit.sourceClass() ? 1 : 0;
            offers.types[name] = (offers.types[name] ?? 0) + 1;
            offers.upgradable +=
              upgrade !== null && upgradesOn(defaultGame, unit, unit.tile())
                ? 1
                : 0;
            offers.offered += action === null ? 0 : 1;
            offers.affordable +=
              action !== null &&
              gold >=
                action.cost() +
                  aiUpgradeReserve(
                    defaultGame.cities.getByPlayer(player).length
                  )
                ? 1
                : 0;
          });
      })
    )
  );

  UpgradeUnit.prototype.perform = function (this: any) {
    const unit = this.unit(),
      from = typeNameOf(unit.constructor),
      treasury = goldOf(defaultGame.playerTreasuries, unit.player()),
      goldBefore = treasury?.value() ?? 0,
      veteran = (): boolean =>
        defaultGame.unitImprovements
          .getByUnit(unit)
          .some((improvement: unknown) => improvement instanceof Veteran),
      veteranBefore = veteran(),
      damageBefore = unit.damage(),
      where = upgradesOn(defaultGame, unit, unit.tile()),
      before = defaultGame.units.entries().length;

    perform.call(this);

    const to = typeNameOf(unit.constructor);

    if (to === from) {
      return;
    }

    paid.push({
      turn: turns,
      player: String(unit.player().id()),
      reserve: aiUpgradeReserve(
        defaultGame.cities.getByPlayer(unit.player()).length
      ),
      unit: String(unit.id()),
      from,
      to,
      cost: this.cost(),
      goldBefore,
      goldAfter: treasury?.value() ?? 0,
      sameUnit:
        defaultGame.units.entries().includes(unit) &&
        defaultGame.units.entries().length === before,
      veteranKept: veteran() === veteranBefore,
      damageKept: unit.damage() === damageBefore,
      movesAfter: unit.moves().value(),
      where,
    });
  };
};

const receivers = new Map<string, (data: any, meta?: any) => void>(),
  sent: { channel: string; data: any }[] = [],
  replies: { channel: string; data: any; id: number }[] = [],
  transport: any = {
    receive: (channel: string, handler: (data: any) => void) => {
      receivers.set(channel, handler);

      return () => {};
    },
    receiveOnce: () => () => {},
    reply: (channel: string, data: any, id: number) => {
      replies.push({ channel, data, id });
    },
    request: () => new Promise(() => {}),
    send: (channel: string, data: any) => {
      sent.push({ channel, data });
    },
  },
  until = async (done: () => boolean, tries = 120000): Promise<boolean> => {
    for (let i = 0; i < tries; i++) {
      if (done()) {
        return true;
      }

      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return false;
  },
  ask = async (channel: string, data: unknown): Promise<any> => {
    const id = 1000 + replies.length + sent.length;

    receivers.get(channel)!(data, { id });

    let answered: { data: any } | undefined, refused: any;

    await until(() => {
      answered = replies.find((candidate) => candidate.id === id);
      refused = sent.find(
        (candidate) =>
          candidate.channel === 'requestFailed' && candidate.data?.id === id
      );

      return answered !== undefined || refused !== undefined;
    });

    if (answered === undefined) {
      throw new Error(refused?.data?.message ?? `${channel} wasn't answered`);
    }

    return answered.data;
  },
  saved = (): any => {
    receivers.get('save')!({ name: 'upgrades' });

    const message = [...sent]
      .reverse()
      .find(({ channel }) => channel === 'saveGame');

    return message ? JSON.parse(message.data.data) : null;
  },
  loadFinished = (): boolean =>
    sent.some(
      ({ channel, data }) =>
        channel === 'loadFailed' ||
        (channel === 'notification' &&
          typeof data === 'string' &&
          data.startsWith('loaded'))
    ),
  loadFailure = (): string | null =>
    sent.find(({ channel }) => channel === 'loadFailed')?.data?.message ?? null,
  // What of the plugins is in this game.
  present = () => ({
    leonardo: defaultGame.availableCityBuildItems
      .entries()
      .some((Item) => typeNameOf(Item) === 'LeonardosWorkshop'),
    rules: defaultGame.rules
      .entries()
      .filter((rule) => /^upgrades(-civ1)?:/.test(rule.id() ?? '')).length,
  }),
  leonardos = (): number =>
    defaultGame.wonders
      .entries()
      .filter(
        (wonder) =>
          typeNameOf(wonder.constructor as never) === 'LeonardosWorkshop'
      ).length,
  // Every Leonardo's Workshop built in the game, standing or since lost with its city.
  leonardosBuilt = (): number => {
    const Workshop = defaultGame.availableCityBuildItems
      .entries()
      .find((Item) => typeNameOf(Item) === 'LeonardosWorkshop');

    return Workshop === undefined
      ? 0
      : defaultGame.cityImprovements.getByType(Workshop as never, true).length;
  },
  report = (what: object): void => {
    process.stdout.write(`\n${JSON.stringify(what)}\n`);
    process.exit(0);
  },
  workerErrors = () =>
    sent
      .filter(({ channel }) => channel === 'workerError')
      .map(({ data }) => data);

// The strategies that run at the end of a computer player's turn, in the order they run: what the end of turn can't
//  pay for in its cities' builds is what an upgrade is bought with.
const afterTurnOrder = async (): Promise<string[]> => {
  const { instance: strategies } = await import(
      '@civ-clone/core-strategy/StrategyRegistry'
    ),
    { default: AfterTurn } = await import(
      '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn'
    ),
    [player] = defaultGame.players.entries();

  return strategies
    .ordered(new AfterTurn(player, player))
    .map((strategy: object) => strategy.constructor.name);
};

console.error = () => {};
console.warn = () => {};

const withoutUpgrades = {
  ...pluginSets,
  addOns: pluginSets.addOns.filter(({ id }) => id !== 'upgrades'),
};

new Game(
  transport,
  pluginsFrom(
    (scenario === 'load-missing' ? withoutUpgrades : pluginSets) as never
  )
);

(async (): Promise<void> => {
  receivers.get('setOption')!({ name: 'automateLocalPlayer', value: true });

  if (scenario === 'plain' || scenario === 'ticked') {
    const offered = await ask('pluginSets', []);

    await ask('choosePluginSet', {
      id: SET,
      addOns: scenario === 'ticked' ? ['upgrades'] : [],
    });

    if (scenario === 'ticked') {
      await watch();
    }

    Object.entries({
      width: 40,
      // Even, as a staggered isometric world (the Civ2 sets') must be to wrap north to south.
      height: 26,
      difficulty: 'Chieftain',
      seats: [{ kind: 'human' }, { kind: 'computer' }, { kind: 'computer' }],
    }).forEach(([option, value]) =>
      receivers.get('setOption')!({ name: option, value })
    );

    receivers.get('start')!(null);

    if (!(await until(() => turns >= TURNS))) {
      throw new Error(
        `the game never reached turn ${TURNS}: ${JSON.stringify(
          workerErrors()
        )}`
      );
    }

    const written = saved();

    writeFileSync(file, JSON.stringify(written));

    // Once the game is saved, every player is given every advance, and the units in their cities are asked again what
    //  they upgrade to for gold: in a short game no one may know the advance that makes a unit obsolete.
    const allKnown = { units: 0, upgradable: 0 };

    if (scenario === 'ticked') {
      const { paidUpgradeOf, upgradesOn } = await import('@civ-clone/upgrades');

      defaultGame.players.entries().forEach((player: any) => {
        const research = defaultGame.playerResearch.getByPlayer(player);

        defaultGame.advances
          .entries()
          .filter((Advance: any) => !research.completed(Advance))
          .forEach((Advance: any) => research.addAdvance(Advance));

        defaultGame.cities
          .getByPlayer(player)
          .flatMap((city: any) => defaultGame.units.getByTile(city.tile()))
          .filter((unit: any) => unit.player() === player)
          .forEach((unit: any) => {
            allKnown.units++;
            allKnown.upgradable +=
              paidUpgradeOf(defaultGame, unit) !== null &&
              upgradesOn(defaultGame, unit, unit.tile())
                ? 1
                : 0;
          });
      });
    }

    report({
      offered: (offered.addOns ?? []).map(({ id }: { id: string }) => id),
      offeredFor:
        pluginSets.addOns.find(({ id }) => id === 'upgrades')?.sets ?? [],
      set: SET,
      present: present(),
      paid,
      causes,
      belowZero,
      offers,
      allKnown,
      forcedLeonardo: forced,
      forcedPlayer,
      afterTurn: await afterTurnOrder(),
      leonardos: leonardos(),
      leonardosBuilt: leonardosBuilt(),
      addOns: written.addOns ?? null,
      inManifest: written.engine.plugins['@civ-clone/upgrades'] ?? null,
      uiPackages: (() => {
        // The first hand-over, as the page reads it: the hierarchy is a reference into its objects.
        const data = sent.find(({ channel }) => channel === 'gameData')?.data;

        return data?.objects?.[data.hierarchy?.['#ref']]?.uiPackages ?? null;
      })(),
      workerErrors: workerErrors(),
    });

    return;
  }

  const read = JSON.parse(readFileSync(file, 'utf8'));

  receivers.get('load')!({ data: JSON.stringify(read) });

  await until(loadFinished);

  const failure = loadFailure();

  if (failure !== null) {
    report({ failure, present: present() });

    return;
  }

  const leonardosAtLoad = leonardos(),
    turnsAtLoad = turns;

  await until(() => turns >= turnsAtLoad + 5);

  report({
    failure,
    present: present(),
    leonardosAtLoad,
    turnsPlayed: turns - turnsAtLoad,
    workerErrors: workerErrors(),
  });
})().catch((error: Error) => {
  process.stdout.write(
    `\n${JSON.stringify({ error: error.message, stack: error.stack })}\n`
  );
  process.exit(1);
});
