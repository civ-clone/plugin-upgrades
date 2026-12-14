/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import leonardosWorkshop from './art/wonders/leonardosworkshop.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { t } from 'i18next';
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
 * Asks before paying for an upgrade, saying what it costs and what the treasury holds; with too little gold, says so
 *  and offers only to cancel.
 */
export const upgradePrompt = ({
  unit,
  action,
  perform,
}: UnitActionPromptContext): void => {
  const upgrade = action as unknown as UpgradeAction,
    gold = goldOf(unit.player),
    values = {
      unit: unitName(unit._),
      target: unitName(upgrade.target._),
      cost: upgrade.cost,
      gold,
      interpolation: { escapeValue: false },
    };

  new ActionWindow(
    t('Upgrades.prompt.title'),
    gold >= upgrade.cost
      ? t('Upgrades.prompt.body', values)
      : t('Upgrades.prompt.short', values),
    {
      actions: {
        primary: {
          label: t('Upgrades.prompt.cancel'),
          action: (window) => window.close(),
        },
        ...(gold >= upgrade.cost
          ? {
              upgrade: {
                label: t('Upgrades.prompt.confirm'),
                action: (window) => {
                  window.close();

                  perform(action);
                },
              },
            }
          : {}),
      },
    }
  );
};

/**
 * Upgrades' page part, in a game that has the add-on: U upgrades the active unit (after saying what it costs), and
 *  Leonardo's Workshop, which comes with it, has its picture in the Wonders report on the packs Civilization's games
 *  are drawn with. Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(unitActionKeys, 'UpgradeUnit', { key: 'U' });
  scope.register(unitActionPrompts, 'UpgradeUnit', { prompt: upgradePrompt });
  scope.register(pluginArt, 'upgrades-wonders', {
    packs: ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'],
    sprites: { 'wonders/leonardosworkshop': leonardosWorkshop },
  });
};
