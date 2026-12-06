import { MATERIALS, RELICS, ROOM_LABEL } from '../data/content';
import { useGame } from '../game/store';
import type { MaterialId } from '../game/types';
import { PixelSprite } from '../pixel/PixelSprite';
import { StatBar } from './StatBar';

export function Dungeon() {
  const dungeon = useGame((s) => s.dungeon);
  const exploreRoom = useGame((s) => s.exploreRoom);
  const abandonRun = useGame((s) => s.abandonRun);

  if (!dungeon) return null;

  const bag = (Object.entries(dungeon.bag) as [MaterialId, number][]).filter(
    ([, n]) => n > 0,
  );
  const current = dungeon.rooms[Math.min(dungeon.roomIndex, dungeon.rooms.length - 1)];
  const atExit = current?.kind === 'exit' && current.cleared;

  return (
    <section className="screen dungeon-screen">
      <StatBar />
      <div className="dungeon-hero">
        <div className="dungeon-fog" aria-hidden />
        <div className="dungeon-copy">
          <p className="eyebrow">雾廊地牢 · 地图探索</p>
          <h2>第 {dungeon.floor} 层</h2>
          <p className="lede">
            房间 {Math.min(dungeon.roomIndex + 1, dungeon.rooms.length)} /{' '}
            {dungeon.rooms.length}
            {atExit ? ' · 出口已打开' : ''}
          </p>
        </div>
        <div className="dungeon-hero__sprite">
          <PixelSprite kind="player" anim="idle" scale={3} />
        </div>
      </div>

      <div className="floor-map" aria-label="本层地图">
        {dungeon.rooms.map((room, i) => {
          const active = i === dungeon.roomIndex && !room.cleared;
          const here = i === Math.min(dungeon.roomIndex, dungeon.rooms.length - 1);
          return (
            <div
              key={`${dungeon.floor}-${i}`}
              className={[
                'floor-map__cell',
                room.revealed ? 'is-revealed' : 'is-hidden',
                room.cleared ? 'is-cleared' : '',
                here ? 'is-here' : '',
                active ? 'is-active' : '',
                `is-${room.kind}`,
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="floor-map__idx">{i + 1}</span>
              <strong>
                {room.revealed ? ROOM_LABEL[room.kind] ?? room.kind : '???'}
              </strong>
            </div>
          );
        })}
      </div>

      <div className="dungeon-body">
        <div className="log-panel">
          <h3 className="section-label">探索记录</h3>
          <ul className="log-list">
            {dungeon.log.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        </div>
        <aside className="run-bag">
          <h3 className="section-label">本趟背包</h3>
          <p className="gold">金币 +{dungeon.goldBag}</p>
          {dungeon.relics.length > 0 && (
            <ul className="relic-list">
              {dungeon.relics.map((id) => {
                const r = RELICS.find((x) => x.id === id)!;
                return <li key={id}>{r.name}</li>;
              })}
            </ul>
          )}
          {bag.length === 0 ? (
            <p className="empty">还没采到东西。</p>
          ) : (
            <ul>
              {bag.map(([id, n]) => (
                <li key={id}>
                  {MATERIALS[id].name} x{n}
                </li>
              ))}
            </ul>
          )}
          <p className="hint">配方碎片掉落会直接记入图鉴袋；素材战败减半。</p>
        </aside>
      </div>

      <div className="cta-row dungeon-actions">
        <button type="button" className="btn btn--primary" onClick={exploreRoom}>
          {atExit ? '深入下一层' : '探索当前房间'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={abandonRun}>
          撤回工坊
        </button>
      </div>
    </section>
  );
}
