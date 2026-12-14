import Game from '@civ-clone/core-game/Game';
/**
 * What Civilization's units upgrade to, in a game with Upgrades, along their paths (`civ1Paths`):
 *  - for gold, the furthest unit along the path that their player can build and that isn't obsolete for them yet (an
 *    `UpgradeTarget` rule, `pathTarget`), offered as soon as the player can build it;
 *  - by Leonardo's Workshop, as Civilization II's, only a unit that is obsolete for its player, one upgrade at a time,
 *    to the first unit along its path that they can build and that isn't obsolete for them too (a
 *    `LeonardosWorkshopTarget` rule, `obsoletePathTarget`).
 * Also the paths as `upgradesTo` entries, for the Civilopedia.
 */
export declare const register: (game: Game) => void;
export default register;
