import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import ActionWindow from '@civ-clone/ui-component-window/ActionWindow';
import ConfirmationWindow from '@civ-clone/ui-component-window/ConfirmationWindow';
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
 * The Upgrade order: U upgrades the active unit, after saying what it costs, and its button shows the unit it would
 *  become. For a game whose rules offer `UpgradeUnit`, the add-on's or its own; `translations/en` has its words.
 *  Only one part of a game's page may register it, so a game with upgrades of its own can't have the add-on too.
 */
export const upgradeOrder = (scope: GameScope): void => {
  scope.register(unitActionKeys, 'UpgradeUnit', { key: 'U' });
  scope.register(unitActionIcons, 'UpgradeUnit', upgradeIcon);
  scope.register(unitActionPrompts, 'UpgradeUnit', { prompt: upgradePrompt });
};

export default upgradeOrder;
