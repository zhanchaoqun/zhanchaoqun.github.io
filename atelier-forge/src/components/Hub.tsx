import { CHAPTERS } from '../data/content';
import { getChapterMissing, useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Hub() {
  const setScreen = useGame((s) => s.setScreen);
  const enterDungeon = useGame((s) => s.enterDungeon);
  const rest = useGame((s) => s.rest);
  const state = useGame();
  const chapter = CHAPTERS.find((c) => c.id === state.chapter)!;
  const missing = getChapterMissing(state);

  return (
    <section className="screen hub">
      <StatBar />
      <div className="hub__stage">
        <div className="hub__visual" aria-hidden>
          <div className="forge-glow" />
          <div className="workshop-silhouette" />
        </div>
        <div className="hub__copy">
          <p className="eyebrow">工坊大厅</p>
          <h2>{chapter.title}</h2>
          <p className="lede">{chapter.summary}</p>
          <p className="goal">
            当前目标：{missing.length === 0 ? '条件已齐，可去主线领取进度。' : missing.join('；')}
          </p>
        </div>
      </div>
      <nav className="hub__nav" aria-label="工坊行动">
        <button type="button" className="panel-btn" onClick={() => setScreen('workshop')}>
          <strong>炼金台</strong>
          <span>用素材组装成品</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('inventory')}>
          <strong>库存柜</strong>
          <span>素材、药剂与售卖</span>
        </button>
        <button type="button" className="panel-btn panel-btn--accent" onClick={enterDungeon}>
          <strong>进入雾廊</strong>
          <span>战斗、采集、短途 roguelike</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('story')}>
          <strong>主线手记</strong>
          <span>章节目标与奖励</span>
        </button>
        <button type="button" className="panel-btn" onClick={rest}>
          <strong>炉边休息</strong>
          <span>花费 8 金回满生命</span>
        </button>
      </nav>
    </section>
  );
}
