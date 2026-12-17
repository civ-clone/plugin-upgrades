import i18next from 'i18next';
import yieldMark from '@civ-clone/ui-protocol/yieldMark';

i18next.addResources('en', 'addon', {
  'upgrades.name': 'Upgrades',
  'upgrades.description':
    'Pay gold to make a unit its newer type, in your own territory (or in or beside one of your cities). It keeps its veteran status, and its turn ends. Leonardo’s Workshop comes with it.',
});

i18next.addResources('en', 'unit', {
  'Action.UpgradeUnit.name': 'Upgrade',
  'Action.UpgradeUnit.label': `Upgrade to $t(unit:{{action.target._}}.name) ({{action.cost, number}} ${yieldMark(
    'Gold'
  )}gold)`,
});

i18next.addResources('en', 'wonder', {
  'LeonardosWorkshop.name': 'Leonardo’s Workshop',
});

i18next.addResources('en', 'default', {
  'Upgrades.prompt.title': 'Upgrade',
  'Upgrades.prompt.body': `Upgrade {{from}} to {{to}} for {{cost, number}} ${yieldMark(
    'Gold'
  )}gold? The treasury holds {{gold, number}} ${yieldMark('Gold')}gold.`,
  'Upgrades.prompt.short': `Upgrading {{from}} to {{to}} costs {{cost, number}} ${yieldMark(
    'Gold'
  )}gold, but the treasury holds only {{gold, number}} ${yieldMark(
    'Gold'
  )}gold.`,
  'Upgrades.prompt.confirm': 'Upgrade',
  'Upgrades.prompt.cancel': 'Cancel',
});

i18next.addResources('en', 'default', {
  'Civilopedia.name.UpgradeUnit': 'Upgrades',
  'Civilopedia.text.UpgradeUnit':
    'A unit with moves left can be upgraded to the newer unit of its kind, once you can build it, in your own territory (or in or beside one of your cities in a game without borders). It costs gold: more for a bigger step, about half of buying the new unit. The unit keeps its veteran status and its damage, and its turn ends. Leonardo’s Workshop upgrades its owner’s units for nothing, one step each time they gain an advance, but they lose their veteran status.',
  'Civilopedia.subject.upgradesTo': 'Upgrades to {{targets}}',
  'Civilopedia.subject.upgradesTo_any': 'Upgrades to one of {{targets}}',
  'Civilopedia.target.upgradesTo': 'Upgraded from {{subject}}',
});
