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
 * The gold a computer player keeps after paying for an upgrade: it pays only while it has the price and this much
 *  more. Computer players spend their gold as it comes, so one that waited for more than this would hardly ever
 *  upgrade (twice the price saw no upgrade at all in 100-turn games on a small map).
 */
export declare const AI_UPGRADE_KEEP = 25;
/** The most units a computer player pays to upgrade in a turn. */
export declare const AI_UPGRADES_A_TURN = 2;
