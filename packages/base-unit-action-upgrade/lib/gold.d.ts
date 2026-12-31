import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
/** `player`'s gold, or `null` if they have no treasury of it. */
export declare const goldOf: (
  playerTreasuries: PlayerTreasuryRegistry,
  player: Player
) => PlayerTreasury | null;
