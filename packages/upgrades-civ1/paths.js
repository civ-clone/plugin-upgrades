"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civ1Paths = void 0;
const Units_1 = require("@civ-clone/civ1-unit/Units");
/**
 * Civilization's units' upgrades. Civilization had no upgrades of its own: these keep each unit's role, as
 *  Civilization II's table does, so a defender becomes a defender and an attacker an attacker. A unit with no later
 *  unit in its role has none: the Frigate (no later ship both carries and fights), the Cruiser, the Battleship, the air
 *  units, the Settlers, the Diplomat, the Caravan, the Submarine, the Carrier, the Nuclear and the last of each path.
 */
exports.civ1Paths = [
    // Foot.
    [Units_1.Warrior, Units_1.Spearman],
    [Units_1.Spearman, Units_1.Musketman],
    [Units_1.Swordman, Units_1.Musketman],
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