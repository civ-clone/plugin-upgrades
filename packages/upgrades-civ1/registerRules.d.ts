import Game from '@civ-clone/core-game/Game';
/**
 * What Civilization's units upgrade to, in a game with Upgrades: the first unit along their path (`civ1Paths`) their
 *  player can build, as an `UpgradeTarget` rule, which Leonardo's Workshop and paid upgrades both ask. Also the paths
 *  as `upgradesTo` entries, for the Civilopedia.
 */
export declare const register: (game: Game) => void;
export default register;
