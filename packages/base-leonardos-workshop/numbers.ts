import Advance from '@civ-clone/core-science/Advance';
import Automobile from '@civ-clone/base-science-advance-automobile/Automobile';
import Invention from '@civ-clone/base-science-advance-invention/Invention';

// Leonardo's Workshop as Civilization II has it (RULES.TXT @IMPROVE row 53, @ENDWONDER row 14): 40 rows of shields,
//  Invention to build it, and no use once anyone knows Automobile. Civilization had none: these fit its Wonders too, as
//  its Isaac Newton's College and Magellan's Expedition cost 400 and Invention and Automobile are its own advances.

/** What it costs, in shields: 40 rows of 10. */
export const LEONARDOS_WORKSHOP_COST = 400;

/** The advance a city's player needs to build it. */
export const LEONARDOS_WORKSHOP_REQUIRES: typeof Advance = Invention;

/** The advance whose discovery by anyone ends its effect. */
export const LEONARDOS_WORKSHOP_OBSOLETED_BY: typeof Advance = Automobile;
