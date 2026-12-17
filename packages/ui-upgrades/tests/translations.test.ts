import './lib/renderer';
import { expect } from 'chai';
import i18next from 'i18next';

const values = {
  from: 'Knight',
  to: 'Tank',
  cost: 1260,
  gold: 12369,
  interpolation: { escapeValue: false },
};

describe('ui-upgrades: amounts of gold', (): void => {
  before(async (): Promise<void> => {
    await i18next.init({
      lng: 'en',
      defaultNS: 'default',
      ns: ['default', 'unit'],
    });
    await import('../translations/en');

    i18next.addResources('en', 'unit', { 'Tank.name': 'Tank' });
  });

  it('should have their separators and the gold icon where an upgrade is asked about', (): void => {
    expect(i18next.t('Upgrades.prompt.body', values)).to.equal(
      'Upgrade Knight to Tank for 1,260 [Gold]gold? The treasury holds 12,369 [Gold]gold.'
    );
  });

  it('should have them where there is too little gold', (): void => {
    expect(
      i18next.t('Upgrades.prompt.short', { ...values, gold: 1100 })
    ).to.equal(
      'Upgrading Knight to Tank costs 1,260 [Gold]gold, but the treasury holds only 1,100 [Gold]gold.'
    );
  });

  it("should have them in the order's own label", (): void => {
    expect(
      i18next.t('Action.UpgradeUnit.label', {
        ns: 'unit',
        action: { cost: 1260, target: { _: 'Tank' } },
      })
    ).to.equal('Upgrade to Tank (1,260 [Gold]gold)');
  });
});
