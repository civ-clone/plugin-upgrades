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
 * The spending reserve, as simple-ai-client's `civ1SpendingPolicy.reserve` keeps it (30 gold, and 10 more a city) for
 *  improvements' upkeep. Its `SpendTreasury` strategy spends everything over that reserve on its cities' builds at the
 *  end of each turn, and this add-on's `UpgradeUnits` runs after it, so an upgrade is bought only with what is still
 *  over the reserve, and never leaves the treasury under it. The numbers are copied rather than read, as the policy's
 *  reserve needs simple-ai-client's own dependencies, which this add-on doesn't have: they must change together.
 */
export declare const AI_SPENDING_RESERVE = 30;
/** The spending reserve's gold for each of the player's cities. */
export declare const AI_SPENDING_RESERVE_PER_CITY = 10;
/** What a computer player keeps after paying for an upgrade, with `cities` cities: the spending reserve. */
export declare const aiUpgradeReserve: (cities: number) => number;
/** The most units a computer player pays to upgrade in a turn. */
export declare const AI_UPGRADES_A_TURN = 2;
