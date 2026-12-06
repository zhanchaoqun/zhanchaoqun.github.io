import { chance, createRng, pick, randInt } from './rng';
import type { MapRoom, RoomKind } from './types';

export function roomsForFloor(floor: number) {
  return 3 + Math.min(3, Math.floor(floor / 2));
}

export function generateFloorRooms(seed: number, floor: number): MapRoom[] {
  const rng = createRng(seed + floor * 7919);
  const count = roomsForFloor(floor);
  const rooms: MapRoom[] = [];

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    let kind: RoomKind;
    if (isLast) {
      kind = 'exit';
    } else if (i === 0) {
      kind = pick(rng, ['combat', 'gather', 'gold'] as RoomKind[]);
    } else {
      const roll = rng();
      if (floor >= 2 && roll < 0.12) kind = 'elite';
      else if (roll < 0.42) kind = 'combat';
      else if (roll < 0.58) kind = 'gather';
      else if (roll < 0.68) kind = 'gold';
      else if (roll < 0.78) kind = 'merchant';
      else if (roll < 0.86) kind = 'shrine';
      else if (roll < 0.92) kind = 'relic';
      else if (roll < 0.96) kind = 'trap';
      else kind = 'cache';
    }
    rooms.push({
      kind,
      revealed: i === 0,
      cleared: false,
    });
  }

  // Guarantee at least one combat-ish room on deeper floors
  if (floor >= 2 && !rooms.some((r) => r.kind === 'combat' || r.kind === 'elite')) {
    rooms[Math.min(1, count - 2)].kind = chance(rng, 0.4) ? 'elite' : 'combat';
  }

  void randInt;
  return rooms;
}
