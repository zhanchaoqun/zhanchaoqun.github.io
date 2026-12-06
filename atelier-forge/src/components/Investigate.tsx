import { INVESTIGATIONS } from '../data/content';
import { useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Investigate() {
  const pendingInvestigate = useGame((s) => s.pendingInvestigate);
  const chooseInvestigation = useGame((s) => s.chooseInvestigation);
  const setScreen = useGame((s) => s.setScreen);
  const inv = INVESTIGATIONS.find((x) => x.id === pendingInvestigate);

  if (!inv?.choices?.length) {
    return (
      <section className="screen panel-screen">
        <StatBar />
        <p className="empty">没有待选调查。</p>
        <button type="button" className="btn btn--ghost" onClick={() => setScreen('hub')}>
          返回
        </button>
      </section>
    );
  }

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">互斥调查</p>
          <h2>{inv.title}</h2>
          <p className="lede">只能选一边。另一条配方会从你的书里消失。</p>
        </div>
      </div>
      <div className="recipe-grid">
        {inv.choices.map((c) => (
          <article key={c.id} className="recipe-card">
            <header>
              <h3>{c.label}</h3>
            </header>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => chooseInvestigation(c.id)}
            >
              选定此路
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
