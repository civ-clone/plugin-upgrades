"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.options = void 0;
/**
 * Where Leonardo's Workshop's rules go in the rule sets that name the rules it goes beside, as Civilization II has
 *  them: its advance rule straight before the Great Library's (OpenCiv2 `civ_give_advance` calls
 *  `civ_leonardo_upgrade` just before its Great Library check), its rule for the Wonder completed straight after
 *  Darwin's Voyage's (`city_process_production_complete_improvement`), and its capture rule straight before the
 *  Eiffel Tower's. Its capture pass waits for the advance a captor takes from the city, by the first of the steal
 *  rules a game has.
 */
exports.options = {
    place: {
        advance: [
            { before: 'civ2-wonder:player/research-complete/great-library' },
            { before: 'civ1-wonder:player/research-complete/great-library' },
        ],
        built: [{ after: 'civ2-wonder:city/building-complete/darwins-voyage' }],
        captured: [{ before: 'civ2-wonder:city/captured/eiffel-tower' }],
    },
    waitForRules: [
        'civ2-science:city/captured/steal-advance',
        'civ1-science:city/captured/steal-advance',
    ],
};
exports.default = exports.options;
//# sourceMappingURL=options.js.map