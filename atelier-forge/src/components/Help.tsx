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
          <strong>炼金台</strong>
          <span>用素材按配方组装药剂、护符与剧情道具。</span>
        </li>
        <li>
          <strong>雾廊地牢</strong>
          <span>
            每趟是短途 roguelike：战斗、采集、商人、祭坛、遗物与陷阱。战败只留半数素材；主动撤回全拿。
          </span>
        </li>
        <li>
          <strong>工坊改造</strong>
          <span>金币可永久提升攻击、防御、生命上限与成品售价。</span>
        </li>
        <li>
          <strong>主线手记</strong>
          <span>完成炼成目标与层数目标后领取章节奖励，解锁新配方。</span>
        </li>
      </ol>
    </section>
  );
}
