/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import leonardosWorkshop from './art/wonders/leonardosworkshop.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import upgradeOrder from './order';

/**
 * Upgrades' page part, in a game that has the add-on: U upgrades the active unit (after saying what it costs), the
 *  order's button shows the unit it would become, and Leonardo's Workshop, which comes with it, has its picture in the
 *  Wonders report where Civilization's games are drawn with the original's art, which has none. civ.one's pixel art
 *  draws its own (civ1-tileset-pixelart, for each of its packs), so the plugin's would only be turned away there.
 *  Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  upgradeOrder(scope);
  scope.register(pluginArt, 'upgrades-wonders', {
    packs: ['civ1'],
    sprites: { 'wonders/leonardosworkshop': leonardosWorkshop },
  });
};
