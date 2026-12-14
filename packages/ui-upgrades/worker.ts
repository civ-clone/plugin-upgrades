import { contribute } from '@civ-clone/ui-worker-client/contributions';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import LeonardosWorkshop from '@civ-clone/base-wonder-leonardosworkshop/LeonardosWorkshop';

// Upgrades' worker part, in a game that has the add-on: upgrading is a concept in the Civilopedia, linked to Leonardo's
//  Workshop, which upgrades units for free.
contribute('@civ-clone/ui-upgrades', {
  civilopedia: () => [
    { Item: UpgradeUnit, kind: 'concept', links: [LeonardosWorkshop] },
  ],
});
