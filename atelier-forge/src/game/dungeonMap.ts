import { chance, createRng, pick, randInt } from './rng';
import type { BiomeId, MapRoom, RoomKind } from './types';

export function roomsForRun(seed: number) {
  const rng = createRng(seed ^ 0x5f3759df);
  return randInt(rng, 5, 8);
}

export function generateRunRooms(
  seed: number,
  biome: BiomeId,
  opts?: { preferSafer?: boolean; preferInvestigate?: boolean },
): MapRoom[] {
  const rng = createRng(seed + biome.length * 131);
  const count = roomsForRun(seed);
  const rooms: MapRoom[] = [];
  const safer = Boolean(opts?.preferSafer);
  const moreInvest = Boolean(opts?.preferInvestigate);

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    let kind: RoomKind;
    if (isLast) {
      kind = 'exit';
    } else if (i === 0) {
      kind = pick(rng, ['gather', 'gather', 'investigate'] as RoomKind[]);
    } else {
      const roll = rng();
      if (roll < (safer ? 0.06 : 0.1)) kind = 'elite';
      else if (roll < (safer ? 0.28 : 0.38)) kind = 'combat';
      else if (roll < (safer ? 0.58 : 0.62)) kind = 'gather';
      else if (roll < 0.72) kind = 'trade';
      else if (roll < 0.82) kind = 'shrine';
      else if (roll < (moreInvest ? 0.93 : 0.88)) kind = 'investigate';
      else if (roll < 0.95) kind = 'trap';
      else kind = 'cache';
    }
    rooms.push({ kind, revealed: i === 0, cleared: false });
  }

  if (!rooms.some((r) => r.kind === 'combat' || r.kind === 'elite')) {
    rooms[Math.min(1, count - 2)].kind = chance(rng, 0.35) ? 'elite' : 'combat';
  }
  if (biome === 'shop_mist' && count > 3) {
    rooms[1].kind = 'investigate';
  }

  return rooms;
}
