import { MATERIALS, RELICS } from '../data/content';
import { useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Event() {
  const dungeon = useGame((s) => s.dungeon);
  const gold = useGame((s) => s.player.gold);
  const resolveEvent = useGame((s) => s.resolveEvent);

  if (!dungeon?.pendingEvent) return null;
  const event = dungeon.pendingEvent;
  const pocket = gold + dungeon.goldBag;

  let title = '奇遇';
  let body = '';
  let acceptLabel = '接受';
  let showLeave = true;

  if (event.type === 'merchant') {
    title = '雾中商人';
    body = `出售 ${MATERIALS[event.offerId].name} x${event.amount}，要价 ${event.price} 金。（你现有 ${pocket} 金）`;
    acceptLabel = '购买';
  } else if (event.type === 'relic') {
    const relic = RELICS.find((r) => r.id === event.relicId)!;
    title = '遗物';
    body = `「${relic.name}」——${relic.desc}`;
    acceptLabel = '带上它';
  } else if (event.type === 'shrine') {
    title = '静谧祭坛';
    body = `祈愿可恢复 ${event.heal} 生命，并在本趟提高 ${event.blessAtk} 点攻击。`;
    acceptLabel = '祈愿';
  } else if (event.type === 'trap') {
    title = '机关陷阱';
    body = `已经踩中了。预计受到约 ${event.damage} 点伤害。`;
    acceptLabel = '硬扛过去';
    showLeave = false;
  } else if (event.type === 'cache') {
    title = '落灰木匣';
    body = '匣盖松动，里面似乎有东西。';
    acceptLabel = '打开';
    showLeave = false;
  }

  return (
    <section className="screen event-screen">
      <StatBar />
      <article className="event-card">
        <p className="eyebrow">雾廊奇遇</p>
        <h2>{title}</h2>
        <p className="lede">{body}</p>
        <div className="cta-row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => resolveEvent('accept')}
          >
            {acceptLabel}
          </button>
          {showLeave && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => resolveEvent('leave')}
            >
              离开
            </button>
          )}
        </div>
      </article>
    </section>
  );
}
