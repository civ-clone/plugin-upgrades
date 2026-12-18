/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import ConfirmationWindow from '@civ-clone/ui-component-window/ConfirmationWindow';
import leonardosWorkshop from './art/wonders/leonardosworkshop.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { t } from 'i18next';
import {
  UnitActionIcon,
  unitActionIcons,
} from '@civ-clone/ui-assets/lib/unitActionIcon';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';
import {
  UnitActionPromptContext,
  goldOf,
  unitActionPrompts,
} from '@civ-clone/ui-hud/lib/unitActionPrompts';

type UpgradeAction = { _: 'UpgradeUnit'; cost: number; target: { _: string } };

const unitName = (type: string): string =>
  t(`${type}.name`, { ns: 'unit', defaultValue: type });

/**
 * Asks before paying for an upgrade, saying what it costs and what the treasury holds: Enter upgrades, Escape cancels.
 *  With too little gold, says so and offers only to cancel.
 */
export const upgradePrompt = ({
  unit,
  action,
  perform,
}: UnitActionPromptContext): void => {
  const upgrade = action as unknown as UpgradeAction,
    gold = goldOf(unit.player),
    values = {
      // Not `unit`: i18next hands every value to `Intl.NumberFormat`, which takes `unit` as its own option, throws, and
      //  leaves the amounts without their separators.
      from: unitName(unit._),
      to: unitName(upgrade.target._),
      cost: upgrade.cost,
      gold,
      interpolation: { escapeValue: false },
    };

  if (gold < upgrade.cost) {
    new ActionWindow(
      t('Upgrades.prompt.title'),
      t('Upgrades.prompt.short', values),
      {
        actions: {
          primary: {
            label: t('Upgrades.prompt.cancel'),
            cancel: true,
            action: (window) => window.close(),
          },
        },
      }
    );

    return;
  }

  // Closed before the order is sent, so a window the order opens keeps the focus.
  const confirmation: ConfirmationWindow = new ConfirmationWindow(
    t('Upgrades.prompt.title'),
    t('Upgrades.prompt.body', values),
    () => {
      confirmation.close();

      perform(action);
    },
    {
      okLabel: 'Upgrades.prompt.confirm',
      cancelLabel: 'Upgrades.prompt.cancel',
    }
  );
};

// The unit it would become, in its player's colours, as the order's picture: not the unit it is, which is shown already.
const upgradeIcon: UnitActionIcon = ({ action, unit }) => [
  {
    type: 'unit',
    unit: {
      ...unit,
      _: (action as unknown as UpgradeAction).target._,
    },
    fortified: false,
    status: '',
  },
];

/**
 * Upgrades' page part, in a game that has the add-on: U upgrades the active unit (after saying what it costs), the
 *  order's button shows the unit it would become, and Leonardo's Workshop, which comes with it, has its picture in the
 *  Wonders report where Civilization's games are drawn with the original's art, which has none. civ.one's pixel art
 *  draws its own (civ1-tileset-pixelart, for each of its packs), so the plugin's would only be turned away there.
 *  Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(unitActionKeys, 'UpgradeUnit', { key: 'U' });
  scope.register(unitActionIcons, 'UpgradeUnit', upgradeIcon);
  scope.register(unitActionPrompts, 'UpgradeUnit', { prompt: upgradePrompt });
  scope.register(pluginArt, 'upgrades-wonders', {
    packs: ['civ1'],
    sprites: { 'wonders/leonardosworkshop': leonardosWorkshop },
  });
};
