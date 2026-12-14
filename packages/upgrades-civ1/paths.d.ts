import { UpgradePaths } from '@civ-clone/upgrades/lib/pathTargets';
/**
 * Civilization's units' upgrades. Civilization had no upgrades of its own: these keep each unit's role, as
 *  Civilization II's table does, so a defender becomes a defender and an attacker an attacker. A unit with no later
 *  unit in its role has none: the Frigate (no later ship both carries and fights), the Cruiser, the Battleship, the air
 *  units, the Settlers, the Diplomat, the Caravan, the Submarine, the Carrier, the Nuclear and the last of each path.
 */
export declare const civ1Paths: UpgradePaths;
export default civ1Paths;
