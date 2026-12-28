#!/usr/bin/env node
// Plays Upgrades in a checkout of civ-clone/web-renderer, as a player who installs it would:
//
//   node integration/run.js <web-renderer checkout>
//
// It copies this repository's packages into the checkout's `node_modules/@civ-clone` (built first: `npm run build`),
// regenerates the checkout's plugin list, so the add-on is found as any installed one is, and plays each scenario of
// `play.ts` as a process of its own. The checkout must be installed (`pnpm install`); nothing of it is committed.

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const webRenderer = path.resolve(process.argv[2] ?? '');

if (!fs.existsSync(path.join(webRenderer, 'buildPluginList.js'))) {
  process.stderr.write(
    'usage: node integration/run.js <web-renderer checkout>\n'
  );
  process.exit(2);
}

const here = path.resolve(__dirname, '..'),
  installedIn = (name) =>
    path.join(webRenderer, 'node_modules', '@civ-clone', name),
  installed = installedIn('upgrades');

// Real directories, not links: their imports must resolve from the checkout's `node_modules`, so the game has one
//  copy of each engine and UI package.
// Each run's copy is the packages as they are now: a file an earlier run copied that they no longer have (a compiled
//  `page.js` since dropped) is taken out, file by file, or the build would take it.
const filesIn = (directory) =>
  fs.existsSync(directory)
    ? fs
        .readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path.relative(directory, path.join(entry.parentPath, entry.name))
        )
    : [];

[
  'base-leonardos-workshop',
  'base-unit-action-upgrade',
  'leonardos-workshop',
  'upgrades',
  'upgrades-civ1',
  'upgrades-civ2',
  'ui-upgrades',
].forEach((name) => {
  // A link (an installed release: web-renderer installs Leonardo's Workshop for the Civ2 sets) would be written
  //  through, into whatever it points at. The link alone is taken out, never what it points at, and the packages as
  //  they are here go in its place.
  const link = (() => {
    try {
      return fs.lstatSync(installedIn(name)).isSymbolicLink();
    } catch {
      return false;
    }
  })();

  if (link) {
    fs.unlinkSync(installedIn(name));
  }

  const source = path.join(here, 'packages', name),
    target = installedIn(name),
    copied = (file) => !file.split(path.sep).includes('tests'),
    wanted = new Set(filesIn(source).filter(copied));

  filesIn(target)
    .filter((file) => !wanted.has(file))
    .forEach((file) => fs.unlinkSync(path.join(target, file)));

  wanted.forEach((file) => {
    fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
    fs.copyFileSync(path.join(source, file), path.join(target, file));
  });
});

['buildPluginList.js', 'buildTranslationList.js'].forEach((script) =>
  execFileSync(process.execPath, [script], {
    cwd: webRenderer,
    // Their errors reach the log, so a failure says why.
    stdio: ['ignore', 'ignore', 'inherit'],
  })
);

// The UI package imports only what web-renderer's packages export, each as a peer (its own suite, which checks every
//  installed outside UI package).
const packagesCheck = (() => {
  try {
    return execFileSync('npm', ['run', '--silent', 'test:packages'], {
      cwd: webRenderer,
      encoding: 'utf8',
    });
  } catch (error) {
    return (error.stdout || '') + (error.stderr || '');
  }
})();

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'upgrades-')),
  bundle = path.join(directory, 'play.js');

// Beside the installed package, so that the driver's imports resolve from the checkout, as the plugin's do: one copy
//  of each module.
const driver = path.join(installed, '.integration', 'play.ts');

fs.mkdirSync(path.dirname(driver), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'play.ts'), driver);

require(path.join(webRenderer, 'node_modules', 'esbuild')).buildSync({
  entryPoints: [driver],
  bundle: true,
  keepNames: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  outfile: bundle,
  logLevel: 'error',
  alias: { 'web-renderer': webRenderer },
});

const play = (scenario, file, env = {}) => {
  const output = execFileSync(process.execPath, [bundle, scenario, file], {
    cwd: webRenderer,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...env },
  });

  return JSON.parse(output.trim().split('\n').slice(-1)[0]);
};

const plainFile = path.join(directory, 'plain.json'),
  tickedFile = path.join(directory, 'ticked.json'),
  plain = play('plain', plainFile),
  ticked = play('ticked', tickedFile),
  loaded = play('load', tickedFile),
  loadedPlain = play('load', plainFile),
  missing = play('load-missing', tickedFile),
  missingPlain = play('load-missing', plainFile);

// Every other set the add-on is offered for, played with it ticked: "offered in any set".
const otherSets = plain.offeredFor
  .filter((set) => set !== ticked.set)
  .map((set) => [
    set,
    play('ticked', path.join(directory, `${set}.json`), {
      UPGRADES_SET: set,
    }),
  ]);

// What each set's game must show of what was paid for: no treasury below 0, each purchase its price and leaving the
//  player their reserve, where the player may buy it, keeping the unit, its veteran status and damage and ending its turn, none twice in a turn. A short
//  game on a small map may have no purchase at all in one set, so that they're made is checked across the sets.
const paidChecks = (report) => [
  report.belowZero,
  report.paid.filter(
    ({ goldBefore, goldAfter, cost }) => goldBefore - goldAfter !== cost
  ),
  report.paid.filter(({ goldAfter, reserve }) => goldAfter < reserve),
  report.paid.filter(({ where }) => !where),
  report.paid.filter(
    ({ sameUnit, veteranKept, damageKept, movesAfter }) =>
      !sameUnit || !veteranKept || !damageKept || movesAfter !== 0
  ),
  // No unit upgraded twice for gold in one turn.
  report.paid.filter(
    ({ unit, turn }, index) =>
      report.paid.findIndex(
        (other) => other.unit === unit && other.turn === turn
      ) !== index
  ),
  report.workerErrors,
];
const paidExpected = [[], [], [], [], [], [], []];

const gold = (report) =>
  report.paid.reduce((total, { cost }) => total + cost, 0);

// The purchases of the players not given Leonardo's Workshop, and so not given the advances that came with it.
const unforced = (report) =>
  report.paid.filter(({ player }) => player !== report.forcedPlayer);

// Whether any computer player pays for an upgrade unasked. The games aren't seeded, and in about one in four none can
//  afford one when it would (4 of 16 of Civilization's, in 100 turns), so if `reports` show none, up to six more are
//  played before it's taken that they don't.
const boughtUnasked = (reports) => {
  const bought = (report) => unforced(report).length > 0;

  for (let more = 0; !reports.some(bought) && more < 6; more++) {
    reports = [
      play('ticked', path.join(directory, `more-${more}.json`), {
        UPGRADES_SET: 'civ1',
      }),
    ];
  }

  return reports.some(bought);
};

// Where the add-on's end-of-turn purchases come among the computer players' strategies.
const afterSpending = ({ afterTurn }) =>
  afterTurn.includes('SpendTreasury') &&
  afterTurn.indexOf('SpendTreasury') < afterTurn.indexOf('UpgradeUnits');

const checks = [
  ['the add-on is offered', plain.offered.includes('upgrades'), true],
  [
    'unticked, a game has none of its rules, nor Leonardo’s Workshop in a set without it',
    plain.present,
    { leonardo: false, rules: 0 },
  ],
  ['and saves no add-on', [plain.addOns, plain.inManifest], [null, null]],
  [
    'ticked, its rules and Leonardo’s Workshop are in the game',
    [ticked.present.leonardo, ticked.present.rules > 0],
    [true, true],
  ],
  [
    'no treasury goes below 0; each upgrade takes its price, where the player may, and keeps the unit, its veteran status and damage, ending its turn; none twice in a turn; no worker errors',
    paidChecks(ticked),
    paidExpected,
  ],
  [
    'its save names the add-on',
    [ticked.addOns, ticked.inManifest !== null],
    [['upgrades'], true],
  ],
  [
    'the game names its UI package, for the page to start',
    ticked.uiPackages,
    ['@civ-clone/ui-upgrades'],
  ],
  [
    'whose imports of the renderer are of what it exports, as peers',
    /^PASS packages/m.test(packagesCheck) ||
      packagesCheck.trim().split('\n').slice(-12).join('\n'),
    true,
  ],
  ['no worker errors unticked', plain.workerErrors, []],
  [
    'a save made with it loads with it, and plays on',
    [loaded.failure, loaded.turnsPlayed >= 5, loaded.workerErrors],
    [null, true, []],
  ],
  [
    'with Leonardo’s Workshop as it was',
    loaded.leonardosAtLoad,
    ticked.leonardos,
  ],
  [
    'it is offered for other sets too, and they are played',
    otherSets.length > 0,
    true,
  ],
  ...otherSets.map(([set, report]) => [
    `on ${set} too, what is paid for is as it should be`,
    paidChecks(report),
    paidExpected,
  ]),
  ...[[ticked.set, ticked], ...otherSets].map(([set, report]) => [
    `on ${set}, once every advance is known, units in cities can be upgraded for gold`,
    report.allKnown.upgradable > 0,
    true,
  ]),
  [
    'computer players pay for upgrades of their own accord, in the games played, leaving out the one given Leonardo’s Workshop and its advances',
    boughtUnasked([ticked, ...otherSets.map(([, report]) => report)]),
    true,
  ],
  [
    'at the end of a turn, upgrades are bought after the cities’ builds are paid for',
    [ticked, ...otherSets.map(([, report]) => report)].every(afterSpending),
    true,
  ],
  [
    'Leonardo’s Workshop is built in each game played with it, standing at the end or since lost with its city',
    [ticked, ...otherSets.map(([, report]) => report)].every(
      ({ leonardosBuilt }) => leonardosBuilt > 0
    ),
    true,
  ],
  [
    'Leonardo’s Workshop, where it is built, upgrades with the Wonder as the cause',
    [ticked, ...otherSets.map(([, report]) => report)]
      .filter(({ leonardosBuilt }) => leonardosBuilt > 0)
      .every(({ causes }) => (causes['wonder:LeonardosWorkshop'] ?? 0) > 0),
    true,
  ],
  [
    'a save made with it is refused without it',
    typeof missing.failure === 'string',
    true,
  ],
  [
    'a save made without it is unaffected, with it installed or not',
    [loadedPlain.failure, loadedPlain.present, missingPlain.failure],
    [null, { leonardo: false, rules: 0 }, null],
  ],
];

let failed = 0;

checks.forEach(([label, actual, expected]) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);

  failed += ok ? 0 : 1;

  process.stdout.write(
    `${ok ? '  ok  ' : '  FAIL'} ${label}${
      ok
        ? ''
        : `: ${JSON.stringify(actual)} (expected ${JSON.stringify(expected)})`
    }\n`
  );
});

// What upgrading cost, set by set: how many units, and the gold.
[[ticked.set, ticked], ...otherSets].forEach(([set, report]) =>
  process.stdout.write(
    `  ${set}: ${report.paid.length} paid upgrades, ${gold(report)} gold (${
      unforced(report).length
    } by players not given Leonardo’s Workshop, ${gold({
      paid: unforced(report),
    })} gold; ${
      report.paid.length - unforced(report).length
    } by the one given it); ${
      report.leonardosBuilt
    } Leonardo’s Workshop built (${
      report.leonardos
    } standing at the end); upgrades by cause ${JSON.stringify(
      report.causes
    )}; at turns' starts ${JSON.stringify(
      report.offers
    )}; with every advance ${JSON.stringify(report.allKnown)}\n`
  )
);

process.stdout.write(
  `\n${failed === 0 ? 'PASS' : 'FAIL'} upgrades in web-renderer (${
    checks.length - failed
  }/${checks.length})\n`
);
process.exit(failed === 0 ? 0 : 1);
