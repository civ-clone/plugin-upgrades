"use strict";
// What a paid upgrade costs, in Civilization V's shape (CvUnit::upgradePrice): a base, and so much a shield for the
//  difference between what the new type and the old cost to build, raised to an exponent and rounded to a step, with a
//  term on the new type's own cost added to the sum. Civ5's own numbers are 10, 2, 1 and 5 on its own production costs,
//  with no such term. Buying a unit outright costs r²/20 + 2r gold for its r shields in Civ1 and Civ2 alike, doubled
//  while the city has put nothing towards it: no sum of shields alone follows that curve, so these are tuned to half of
//  the undoubled price (a city that has started on it, with all r shields still to find). Over every upgrade in the
//  Civ1, Civ2 and enhanced sets, those that pass over a step included, the price is 0.40 (Bomber to Stealth Bomber) to
//  0.64 (Warrior to Mechanized Infantry) of it, 0.50 at the median. Passing over steps costs less than taking them one
//  at a time: Warrior to Mechanized Infantry is 145 gold, against 270 for its four steps.
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_UPGRADES_A_TURN = exports.aiUpgradeReserve = exports.AI_SPENDING_RESERVE_PER_CITY = exports.AI_SPENDING_RESERVE = exports.AI_UPGRADE_KEEP = exports.UPGRADE_COST_ROUNDING = exports.UPGRADE_COST_EXPONENT = exports.UPGRADE_COST_PER_TARGET_SHIELD = exports.UPGRADE_COST_PER_SHIELD = exports.UPGRADE_BASE_COST = void 0;
/** Gold, before the shields. */
exports.UPGRADE_BASE_COST = 0;
/** Gold for each shield the new type costs more than the old. */
exports.UPGRADE_COST_PER_SHIELD = 0.15;
/** Gold for each shield the new type costs. */
exports.UPGRADE_COST_PER_TARGET_SHIELD = 0.5;
/** What the sum is raised to. */
exports.UPGRADE_COST_EXPONENT = 1.45;
/** What the price is rounded to, and the least it can be. */
exports.UPGRADE_COST_ROUNDING = 5;
/**
 * The least gold a computer player keeps after paying for an upgrade: it pays only while it has the price and the
 *  more of this and its spending reserve (`aiUpgradeReserve`).
 */
exports.AI_UPGRADE_KEEP = 25;
/**
 * The spending reserve, as simple-ai-client's `civ1SpendingPolicy` keeps it (30 gold, and 10 more a city) for
 *  improvements' upkeep and its purchases at the end of each turn. That spends everything over the reserve, so the
 *  treasury a turn starts with is the reserve and the turn's income: an upgrade bought then that took the treasury
 *  under the reserve would be paid for out of upkeep. Twice the price, the first rule, waited for gold that never
 *  stayed in the treasury, and bought nothing in 100-turn games.
 */
exports.AI_SPENDING_RESERVE = 30;
/** The spending reserve's gold for each of the player's cities. */
exports.AI_SPENDING_RESERVE_PER_CITY = 10;
/** What a computer player keeps after paying for an upgrade, with `cities` cities. */
const aiUpgradeReserve = (cities) => Math.max(exports.AI_UPGRADE_KEEP, exports.AI_SPENDING_RESERVE + exports.AI_SPENDING_RESERVE_PER_CITY * cities);
exports.aiUpgradeReserve = aiUpgradeReserve;
/** The most units a computer player pays to upgrade in a turn. */
exports.AI_UPGRADES_A_TURN = 2;
//# sourceMappingURL=numbers.js.map