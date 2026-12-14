import { RegisterOptions } from '@civ-clone/base-leonardos-workshop/leonardosWorkshop';
/**
 * Where Leonardo's Workshop's rules go in the rule sets that name the rules it goes beside, as Civilization II has
 *  them: its advance rule straight before the Great Library's (OpenCiv2 `civ_give_advance` calls
 *  `civ_leonardo_upgrade` just before its Great Library check), its rule for the Wonder completed straight after
 *  Darwin's Voyage's (`city_process_production_complete_improvement`), and its capture rule straight before the
 *  Eiffel Tower's. Its capture pass waits for the advance a captor takes from the city, by the first of the steal
 *  rules a game has.
 */
export declare const options: RegisterOptions;
export default options;
