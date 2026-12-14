import {
  hasLeonardosWorkshop,
  register,
} from '@civ-clone/base-leonardos-workshop/leonardosWorkshop';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import options from './options';

export { options };

// A game whose rule set already has Leonardo's Workshop keeps its own.
if (!hasLeonardosWorkshop(defaultGame)) {
  register(defaultGame, options);
}
