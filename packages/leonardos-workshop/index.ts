import {
  hasLeonardosWorkshop,
  register,
} from '@civ-clone/base-leonardos-workshop/leonardosWorkshop';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * The rules that give a captor an advance from a captured city later, by their client's choice: Leonardo's Workshop's
 *  capture pass waits for the first of these a game has, so a unit can go two steps.
 */
export const STEAL_ADVANCE_RULES = [
  'civ1-science:city/captured/steal-advance',
  'civ2-science:city/captured/steal-advance',
];

// A game whose rule set already has Leonardo's Workshop keeps its own.
if (!hasLeonardosWorkshop(defaultGame)) {
  register(defaultGame, { waitForRules: STEAL_ADVANCE_RULES });
}
