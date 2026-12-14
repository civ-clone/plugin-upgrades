"use strict";
// What a paid upgrade costs, in Civilization V's shape (CvUnit::upgradePrice): a base, and so much a shield for the
//  difference between what the new type and the old cost to build, raised to an exponent and rounded to a step. Civ5's
//  own numbers are 10, 2, 1 and 5 on its own production costs; these are tuned so an upgrade along Civilization's paths
//  costs about half of buying the new unit outright in a city that has started on it (r²/20 + 2r gold for r shields):
//  0.5 of it at the median of the thirteen paths, from 0.29 (Ironclad to Cruiser) to 1.83 (Warrior to Spearman).
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_UPGRADES_A_TURN = exports.AI_UPGRADE_KEEP = exports.UPGRADE_COST_ROUNDING = exports.UPGRADE_COST_EXPONENT = exports.UPGRADE_COST_PER_SHIELD = exports.UPGRADE_BASE_COST = void 0;
/** Gold, before the shields. */
exports.UPGRADE_BASE_COST = 80;
/** Gold for each shield the new type costs more than the old. */
exports.UPGRADE_COST_PER_SHIELD = 3;
/** What the sum is raised to. */
exports.UPGRADE_COST_EXPONENT = 1;
/** What the price is rounded to, and the least it can be. */
exports.UPGRADE_COST_ROUNDING = 5;
/**
 * The gold a computer player keeps after paying for an upgrade: it pays only while it has the price and this much
 *  more. Computer players spend their gold as it comes, so one that waited for more than this would hardly ever
 *  upgrade (twice the price saw no upgrade at all in 100-turn games on a small map).
 */
exports.AI_UPGRADE_KEEP = 25;
/** The most units a computer player pays to upgrade in a turn. */
exports.AI_UPGRADES_A_TURN = 2;
//# sourceMappingURL=numbers.js.map