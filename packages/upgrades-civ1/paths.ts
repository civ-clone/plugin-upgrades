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
  Tank,
  Transport,
  Trireme,
  Warrior,
} from '@civ-clone/civ1-unit/Units';
import { UpgradePaths } from '@civ-clone/upgrades/lib/pathTargets';

/**
 * Civilization's units' upgrades. Civilization had no upgrades of its own: these keep each unit's role, as
 *  Civilization II's table does. A unit's role is what it is for, read from its attack and defence: a foot defender
 *  (defence at least its attack) becomes a newer foot defender, a mounted attacker a newer mounted attacker, siege a
 *  newer siege unit, and a ship a newer ship that does the same work. A unit with no later unit in its role has none:
 *  the Swordman (no later foot unit attacks more than it defends), the Frigate (no later ship both carries
 *  and fights), the Cruiser, the Battleship, the air units, the Settlers, the Diplomat, the Caravan, the Submarine, the
 *  Carrier, the Nuclear and the last of each path.
 */
export const civ1Paths: UpgradePaths = [
  // Foot.
  [Warrior, Spearman],
  [Spearman, Musketman],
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
