import { ACT_NAMES, CHAPTERS, LORE_PAGES } from '../data/content';
import { getChapterMissing, useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Story() {
  const setScreen = useGame((s) => s.setScreen);
  const claimChapter = useGame((s) => s.claimChapter);
  const state = useGame();
  const missing = getChapterMissing(state);
  const current = CHAPTERS.find((c) => c.id === state.chapter)!;
  const lore = LORE_PAGES.filter((p) => state.loreUnlocked.includes(p.id));

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">主线手记</p>
          <h2>雾镇纪事 · 九章</h2>
          <p className="lede">炼金与短途推动故事。完成目标后在此领取章节进度。</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回大厅
        </button>
      </div>

      <article className="story-current">
        <p className="eyebrow">
          进行中 · 第 {current.actId} 幕 · {ACT_NAMES[current.actId]} · 第 {current.id} 章
        </p>
        <h3>{current.title}</h3>
        <p>{current.summary}</p>
        <p className="goal">{current.goal}</p>
        {missing.length === 0 ? (
          <button type="button" className="btn btn--primary" onClick={claimChapter}>
            领取章节进度
          </button>
        ) : (
          <ul className="checklist">
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
      </article>

      <div className="chapter-list">
        {CHAPTERS.map((c) => {
          const done = state.completedChapters.includes(c.id);
          const active = c.id === state.chapter && !done;
          return (
            <article
              key={c.id}
              className={`chapter-chip ${done ? 'done' : ''} ${active ? 'active' : ''}`}
            >
              <strong>
                {c.id}. {c.title}
              </strong>
              <span>{done ? '已完成' : active ? '进行中' : '未开启'}</span>
            </article>
          );
        })}
      </div>

      {lore.length > 0 && (
        <>
          <h3 className="section-label">已解锁残页</h3>
          <ul className="inv-list">
            {lore.map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{p.title}</strong>
                  <span>{p.body}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
