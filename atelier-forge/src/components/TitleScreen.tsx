import { useGame } from '../game/store';

export function TitleScreen() {
  const newGame = useGame((s) => s.newGame);
  const continueGame = useGame((s) => s.continueGame);
  const hasSave = useGame(
    (s) =>
      s.completedChapters.length > 0 ||
      s.chapter > 1 ||
      Object.keys(s.flags).length > 0 ||
      Object.keys(s.inventory.products).length > 0,
  );

  return (
    <section className="screen title-screen">
      <div className="title-screen__glow" aria-hidden />
      <div className="title-screen__mist" aria-hidden />
      <div className="title-screen__content">
        <p className="eyebrow">雾镇 · 工坊与地牢</p>
        <h1 className="brand">雾境炼金铺</h1>
        <p className="lede">
          在店里炼成药剂与护符，到雾廊地牢取回素材。主线推进靠配方与层数，每次下潜都是一场短途 roguelike。
        </p>
        <div className="cta-row">
          <button type="button" className="btn btn--primary" onClick={newGame}>
            点燃炉火
          </button>
          {hasSave && (
            <button type="button" className="btn btn--ghost" onClick={continueGame}>
              继续经营
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
