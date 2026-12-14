/** Gold, before the shields. */
export declare const UPGRADE_BASE_COST = 0;
/** Gold for each shield the new type costs more than the old. */
export declare const UPGRADE_COST_PER_SHIELD = 0.15;
/** Gold for each shield the new type costs. */
export declare const UPGRADE_COST_PER_TARGET_SHIELD = 0.5;
/** What the sum is raised to. */
export declare const UPGRADE_COST_EXPONENT = 1.45;
/** What the price is rounded to, and the least it can be. */
export declare const UPGRADE_COST_ROUNDING = 5;
/**
 * The least gold a computer player keeps after paying for an upgrade: it pays only while it has the price and the
 *  more of this and its spending reserve (`aiUpgradeReserve`).
 */
export declare const AI_UPGRADE_KEEP = 25;
/**
 * The spending reserve, as simple-ai-client's `civ1SpendingPolicy` keeps it (30 gold, and 10 more a city) for
 *  improvements' upkeep and its purchases at the end of each turn. That spends everything over the reserve, so the
 *  treasury a turn starts with is the reserve and the turn's income: an upgrade bought then that took the treasury
 *  under the reserve would be paid for out of upkeep. Twice the price, the first rule, waited for gold that never
 *  stayed in the treasury, and bought nothing in 100-turn games.
 */
export declare const AI_SPENDING_RESERVE = 30;
/** The spending reserve's gold for each of the player's cities. */
export declare const AI_SPENDING_RESERVE_PER_CITY = 10;
/** What a computer player keeps after paying for an upgrade, with `cities` cities. */
export declare const aiUpgradeReserve: (cities: number) => number;
/** The most units a computer player pays to upgrade in a turn. */
export declare const AI_UPGRADES_A_TURN = 2;
