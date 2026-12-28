import '@civ-clone/upgrades/lib/pathTargets';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
type UnitType = typeof Unit;
/**
 * Each unit of Civilization II's with what it may become: one type, or two for the Warrior and the Spearman,
 *  which take the ordinary step until their player knows Gunpowder and skip to the Musketman after. A unit with none, or that would only become its own type, is left out.
 */
export declare const civ2Upgrades: () => [UnitType, UnitType[]][];
/**
 * What Civilization II's units upgrade to, as `upgradesTo` entries for the Civilopedia. Only that: civ2-unit's own
 *  `UpgradeTarget` rule already decides what an upgrade, bought or by Leonardo's Workshop, makes a unit into.
 */
export declare const register: (game: Game) => void;
export default register;
