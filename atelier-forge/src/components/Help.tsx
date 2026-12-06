import { useGame } from '../game/store';
import { StatBar } from './StatBar';

export function Help() {
  const setScreen = useGame((s) => s.setScreen);
  const markHelpSeen = useGame((s) => s.markHelpSeen);

  return (
    <section className="screen panel-screen">
      <StatBar />
      <div className="panel-head">
        <div>
          <p className="eyebrow">玩法说明</p>
          <h2>如何经营雾境炼金铺</h2>
        </div>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            markHelpSeen();
            setScreen('hub');
          }}
        >
          知道了
        </button>
      </div>
      <ol className="help-list">
        <li>
          <strong>炼金与配方</strong>
          <span>
            起手 3 条配方。完成主线章节会直接学会关键配方；其余靠地牢掉「配方碎片」在图鉴里拼合（2~4
            片，掉率克制，不强制肝）。
          </span>
        </li>
        <li>
          <strong>雾廊地图</strong>
          <span>
            每层预生成房间：战斗、精英、采集、商人、祭坛、遗物等。探索会点亮下一格。
          </span>
        </li>
        <li>
          <strong>装备养成</strong>
          <span>打造武器/防具/饰品并强化，永久提升实战属性。</span>
        </li>
        <li>
          <strong>工坊改造</strong>
          <span>金币升级炉具，提高售价、基础攻防与生命。</span>
        </li>
      </ol>
    </section>
  );
}
