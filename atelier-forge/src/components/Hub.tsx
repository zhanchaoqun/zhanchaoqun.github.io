import { CHAPTERS } from '../data/content';
import { totalAtk, totalDef, totalMaxHp } from '../game/equipment';
import { getChapterMissing, useGame } from '../game/store';
import { PixelSprite } from '../pixel/PixelSprite';
import { StatBar } from './StatBar';

export function Hub() {
  const setScreen = useGame((s) => s.setScreen);
  const enterDungeon = useGame((s) => s.enterDungeon);
  const rest = useGame((s) => s.rest);
  const seenHelp = useGame((s) => s.seenHelp);
  const state = useGame();
  const chapter = CHAPTERS.find((c) => c.id === state.chapter)!;
  const missing = getChapterMissing(state);
  const fragCount = Object.values(state.inventory.fragments).reduce(
    (a, b) => a + (b ?? 0),
    0,
  );

  return (
    <section className="screen hub">
      <StatBar />
      {!seenHelp && (
        <div className="guide-banner">
          <p>
            第一次掌炉？配方除起手外，靠主线奖励或地牢碎片拼合。先炼愈伤软膏，再进雾廊。
          </p>
          <button type="button" className="btn btn--tiny" onClick={() => setScreen('help')}>
            打开说明
          </button>
        </div>
      )}
      <div className="hub__stage">
        <div className="hub__visual" aria-hidden>
          <div className="forge-glow" />
          <div className="workshop-silhouette" />
          <div className="hub__pixel">
            <PixelSprite kind="player" anim="idle" scale={4} />
          </div>
        </div>
        <div className="hub__copy">
          <p className="eyebrow">工坊大厅</p>
          <h2>{chapter.title}</h2>
          <p className="lede">{chapter.summary}</p>
          <p className="goal">
            当前目标：
            {missing.length === 0
              ? '条件已齐，可去主线领取进度。'
              : missing.join('；')}
          </p>
          <p className="lede">
            实战属性 ATK {totalAtk(state)} · DEF {totalDef(state)} · HP{' '}
            {state.player.hp}/{totalMaxHp(state)}
            {fragCount > 0 ? ` · 碎片袋 ${fragCount}` : ''}
          </p>
        </div>
      </div>
      <nav className="hub__nav" aria-label="工坊行动">
        <button type="button" className="panel-btn" onClick={() => setScreen('workshop')}>
          <strong>炼金台</strong>
          <span>用已学配方组装成品</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('codex')}>
          <strong>配方图鉴</strong>
          <span>任务解锁 / 碎片拼合</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('gear')}>
          <strong>装备工坊</strong>
          <span>打造、穿戴与强化</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('inventory')}>
          <strong>库存柜</strong>
          <span>素材、药剂与售卖</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('upgrades')}>
          <strong>工坊改造</strong>
          <span>永久养成与售价加成</span>
        </button>
        <button type="button" className="panel-btn panel-btn--accent" onClick={enterDungeon}>
          <strong>进入雾廊</strong>
          <span>地图探索 · 掉碎片</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('story')}>
          <strong>主线手记</strong>
          <span>章节目标与配方奖励</span>
        </button>
        <button type="button" className="panel-btn" onClick={rest}>
          <strong>炉边休息</strong>
          <span>花费 8 金回满生命</span>
        </button>
      </nav>
    </section>
  );
}
