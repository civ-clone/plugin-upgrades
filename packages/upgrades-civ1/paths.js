"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civ1Paths = void 0;
const Units_1 = require("@civ-clone/civ1-unit/Units");
/**
 * Civilization's units' upgrades. Civilization had no upgrades of its own: these keep each unit's role, as
 *  Civilization II's table does. A unit's role is what it is for, read from its attack and defence: a foot defender
 *  (defence at least its attack) becomes a newer foot defender, a mounted attacker a newer mounted attacker, siege a
 *  newer siege unit, and a ship a newer ship that does the same work. A unit with no later unit in its role has none:
 *  the Swordman (no later foot unit attacks more than it defends), the Frigate (no later ship both carries
 *  and fights), the Cruiser, the Battleship, the air units, the Settlers, the Diplomat, the Caravan, the Submarine, the
 *  Carrier, the Nuclear and the last of each path.
 */
exports.civ1Paths = [
    // Foot.
    [Units_1.Warrior, Units_1.Spearman],
    [Units_1.Spearman, Units_1.Musketman],
    [Units_1.Musketman, Units_1.Rifleman],
    [Units_1.Rifleman, Units_1.MechanizedInfantry],
    // Mounted.
    [Units_1.Horseman, Units_1.Knight],
    [Units_1.Chariot, Units_1.Knight],
    [Units_1.Knight, Units_1.Tank],
    // Siege.
    [Units_1.Catapult, Units_1.Cannon],
    [Units_1.Cannon, Units_1.Artillery],
    // Sea.
    [Units_1.Trireme, Units_1.Sail],
    [Units_1.Sail, Units_1.Transport],
    [Units_1.Ironclad, Units_1.Cruiser],
];
exports.default = exports.civ1Paths;
//# sourceMappingURL=paths.js.map