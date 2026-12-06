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
          <strong>循环</strong>
          <span>调查 / 委托 → 炼药 → 装入腰包（6 格）→ 短途雾廊（5–8 房）→ 回铺解读。</span>
        </li>
        <li>
          <strong>配方书</strong>
          <span>
            唯一成长轴。起手 3 条；其余靠章节、委托与互斥调查解锁。无装备、无金币墙。
          </span>
        </li>
        <li>
          <strong>互斥选择</strong>
          <span>三对互斥配方只能各选一边，会改地图倾向、剧情与台词。</span>
        </li>
        <li>
          <strong>委托与苔婆</strong>
          <span>12 个手写委托；雾廊里苔婆以物易物，不收金币。</span>
        </li>
      </ol>
    </section>
  );
}
