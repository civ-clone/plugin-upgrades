import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
type UnitType = typeof Unit;
/**
 * What `unit` can be upgraded to for gold now, with the price: the `UpgradeTarget` rules' answer, if it's another type
 *  and the `UpgradeCost` rules price it. `null` otherwise.
 */
export declare const paidUpgradeOf: (
  game: Game,
  unit: Unit
) => {
  Target: UnitType;
  cost: number;
} | null;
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
