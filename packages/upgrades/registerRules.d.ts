import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export { paidUpgradeOf } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';
/**
 * Where `player`'s units can be upgraded: in a game with borders (any of their cities holds its own tile, as a city
 *  always does where there is territory), anywhere they hold; otherwise in or beside one of their cities.
 */
export declare const upgradesOn: (
  game: Game,
  unit: Unit,
  tile: Tile
) => boolean;
/** The add-on's rules and strategy, in `game`. */
export declare const register: (game: Game) => void;
export default register;
