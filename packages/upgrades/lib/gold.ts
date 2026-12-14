import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';

/** `player`'s gold, or `null` if they have no treasury of it. */
export const goldOf = (
  playerTreasuries: PlayerTreasuryRegistry,
  player: Player
): PlayerTreasury | null =>
  playerTreasuries.filter(
    (treasury: PlayerTreasury): boolean =>
      treasury.player() === player && treasury.yield() === Gold
  )[0] ?? null;
