import { ACT_NAMES, CHAPTERS, INVESTIGATIONS } from '../data/content';
import { getChapterMissing, useGame } from '../game/store';
import { PixelSprite } from '../pixel/PixelSprite';
import { StatBar } from './StatBar';

export function Hub() {
  const setScreen = useGame((s) => s.setScreen);
  const enterDungeon = useGame((s) => s.enterDungeon);
  const rest = useGame((s) => s.rest);
  const startInvestigation = useGame((s) => s.startInvestigation);
  const playChapterIntro = useGame((s) => s.playChapterIntro);
  const seenHelp = useGame((s) => s.seenHelp);
  const state = useGame();
  const chapter = CHAPTERS.find((c) => c.id === state.chapter)!;
  const missing = getChapterMissing(state);
  const openInv = INVESTIGATIONS.find(
    (i) =>
      i.chapterId === state.chapter &&
      !state.investigationsDone.includes(i.id),
  );
  const needsBoss = Boolean(chapter.requireBoss);

  return (
    <section className="screen hub">
      <StatBar />
      {!seenHelp && (
        <div className="guide-banner">
          <p>
            循环：调查 / 委托 → 炼药装腰包（6 格）→ 短途雾廊（5–8 房）→ 回铺。成长只靠配方书。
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
          <p className="eyebrow">
            第 {chapter.actId} 幕 · {ACT_NAMES[chapter.actId]} · 第 {chapter.id} 章
          </p>
          <h2>{chapter.title}</h2>
          <p className="lede">{chapter.summary}</p>
          <p className="goal">
            当前目标：
            {missing.length === 0
              ? '条件已齐，可去主线领取进度。'
              : missing.join('；')}
          </p>
        </div>
      </div>
      <nav className="hub__nav" aria-label="工坊行动">
        {openInv && (
          <button
            type="button"
            className="panel-btn panel-btn--accent"
            onClick={() => startInvestigation(openInv.id)}
          >
            <strong>调查：{openInv.title}</strong>
            <span>本章关键抉择</span>
          </button>
        )}
        <button type="button" className="panel-btn" onClick={() => setScreen('workshop')}>
          <strong>炼金台</strong>
          <span>用已学配方组装成品</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('inventory')}>
          <strong>库存与腰包</strong>
          <span>装入战斗用药（6 格）</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('codex')}>
          <strong>配方书</strong>
          <span>章节 / 委托 / 互斥解锁</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('quests')}>
          <strong>铺前委托</strong>
          <span>手写委托，非无限任务板</span>
        </button>
        <button
          type="button"
          className="panel-btn panel-btn--accent"
          onClick={() => enterDungeon(needsBoss)}
        >
          <strong>{needsBoss ? '挑战雾廊（Boss）' : '进入雾廊'}</strong>
          <span>短途 5–8 房 · 房间级探索</span>
        </button>
        <button type="button" className="panel-btn" onClick={() => setScreen('story')}>
          <strong>主线手记</strong>
          <span>章节目标与残页</span>
        </button>
        <button type="button" className="panel-btn" onClick={playChapterIntro}>
          <strong>重听本章开场</strong>
          <span>对白回顾</span>
        </button>
        <button type="button" className="panel-btn" onClick={rest}>
          <strong>炉边休息</strong>
          <span>免费回满生命</span>
        </button>
      </nav>
    </section>
  );
}
