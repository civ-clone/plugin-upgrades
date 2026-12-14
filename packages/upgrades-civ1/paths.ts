import {
  Artillery,
  Cannon,
  Catapult,
  Chariot,
  Cruiser,
  Horseman,
  Ironclad,
  Knight,
  MechanizedInfantry,
  Musketman,
  Rifleman,
  Sail,
  Spearman,
  Swordman,
  Tank,
  Transport,
  Trireme,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import { UpgradePaths } from '@civ-clone/upgrades/lib/pathTargets';

/**
 * Civilization's units' upgrades. Civilization had no upgrades of its own: these keep each unit's role, as
 *  Civilization II's table does, so a defender becomes a defender and an attacker an attacker. A unit with no later
 *  unit in its role has none: the Frigate (no later ship both carries and fights), the Cruiser, the Battleship, the air
 *  units, the Settlers, the Diplomat, the Caravan, the Submarine, the Carrier, the Nuclear and the last of each path.
 */
export const civ1Paths: UpgradePaths = [
  // Foot.
  [Warrior, Spearman],
  [Spearman, Musketman],
  [Swordman, Musketman],
  [Musketman, Rifleman],
  [Rifleman, MechanizedInfantry],
  // Mounted.
  [Horseman, Knight],
  [Chariot, Knight],
  [Knight, Tank],
  // Siege.
  [Catapult, Cannon],
  [Cannon, Artillery],
  // Sea.
  [Trireme, Sail],
  [Sail, Transport],
  [Ironclad, Cruiser],
];

export default civ1Paths;
