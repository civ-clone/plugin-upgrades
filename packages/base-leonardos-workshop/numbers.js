"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEONARDOS_WORKSHOP_OBSOLETED_BY = exports.LEONARDOS_WORKSHOP_REQUIRES = exports.LEONARDOS_WORKSHOP_COST = void 0;
const Automobile_1 = __importDefault(require("@civ-clone/base-science-advance-automobile/Automobile"));
const Invention_1 = __importDefault(require("@civ-clone/base-science-advance-invention/Invention"));
// Leonardo's Workshop as Civilization II has it (RULES.TXT @IMPROVE row 53, @ENDWONDER row 14): 40 rows of shields,
//  Invention to build it, and no use once anyone knows Automobile. Civilization had none: these fit its Wonders too, as
//  its Isaac Newton's College and Magellan's Expedition cost 400 and Invention and Automobile are its own advances.
/** What it costs, in shields: 40 rows of 10. */
exports.LEONARDOS_WORKSHOP_COST = 400;
/** The advance a city's player needs to build it. */
exports.LEONARDOS_WORKSHOP_REQUIRES = Invention_1.default;
/** The advance whose discovery by anyone ends its effect. */
exports.LEONARDOS_WORKSHOP_OBSOLETED_BY = Automobile_1.default;
//# sourceMappingURL=numbers.js.map