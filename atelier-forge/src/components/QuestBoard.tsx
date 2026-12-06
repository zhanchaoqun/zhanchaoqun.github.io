import { useMemo, useState } from 'react';
import './story.css';

/** 委托状态 */
export type QuestStatus = 'locked' | 'available' | 'active' | 'done';

/** 单条委托；数据文件落地前的最小回退接口 */
export interface QuestItem {
  id: string;
  title: string;
  summary: string;
  giver: string;
  stage: string;
  status: QuestStatus;
  objectivesText: string[];
  rewardText: string;
}

export interface QuestBoardProps {
  quests: QuestItem[];
  onAccept: (id: string) => void;
  onTurnIn: (id: string) => void;
  onBack: () => void;
}

const STATUS_LABEL: Record<QuestStatus, string> = {
  locked: '未解锁',
  available: '可接取',
  active: '进行中',
  done: '已完成',
};

const ALL_STAGES = '全部';

/**
 * 雾境炼金铺 · 委托看板
 * 按阶段筛选，展示可接 / 交还操作。
 */
export function QuestBoard({ quests, onAccept, onTurnIn, onBack }: QuestBoardProps) {
  const stages = useMemo(() => {
    const set = new Set<string>();
    for (const q of quests) {
      if (q.stage) set.add(q.stage);
    }
    return [ALL_STAGES, ...Array.from(set)];
  }, [quests]);

  const [stageFilter, setStageFilter] = useState(ALL_STAGES);

  const filtered = useMemo(() => {
    if (stageFilter === ALL_STAGES) return quests;
    return quests.filter((q) => q.stage === stageFilter);
  }, [quests, stageFilter]);

  return (
    <section className="story-root quest-board" aria-label="委托看板">
      <div className="quest-board__head">
        <div>
          <p className="quest-board__eyebrow">雾镇告示</p>
          <h2 className="quest-board__title">委托看板</h2>
          <p className="quest-board__lede">
            接取镇民委托，完成目标后于此交还。松烟与灯火之间，总有人需要炼金师。
          </p>
        </div>
        <button type="button" className="dialogue-btn dialogue-btn--ghost" onClick={onBack}>
          返回
        </button>
      </div>

      <div className="quest-stage-chips" role="tablist" aria-label="阶段筛选">
        {stages.map((stage) => (
          <button
            key={stage}
            type="button"
            role="tab"
            aria-selected={stageFilter === stage}
            className={`quest-stage-chip${stageFilter === stage ? ' is-active' : ''}`}
            onClick={() => setStageFilter(stage)}
          >
            {stage}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="quest-empty">此阶段暂无委托</p>
      ) : (
        <ul className="quest-list">
          {filtered.map((quest, i) => (
            <li
              key={quest.id}
              className={`quest-card is-${quest.status}`}
              style={{ animationDelay: `${Math.min(i, 6) * 0.04}s` }}
            >
              <div className="quest-card__top">
                <h3 className="quest-card__title">{quest.title}</h3>
                <div className="quest-card__meta">
                  <span>委托人 · {quest.giver}</span>
                  <span>{quest.stage}</span>
                  <span className="quest-card__status">{STATUS_LABEL[quest.status]}</span>
                </div>
              </div>

              <p className="quest-card__summary">{quest.summary}</p>

              {quest.objectivesText.length > 0 && (
                <ul className="quest-card__objectives">
                  {quest.objectivesText.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              )}

              {quest.rewardText && (
                <p className="quest-card__reward">报酬：{quest.rewardText}</p>
              )}

              <div className="quest-card__actions">
                {quest.status === 'available' && (
                  <button
                    type="button"
                    className="dialogue-btn dialogue-btn--primary"
                    onClick={() => onAccept(quest.id)}
                  >
                    接取委托
                  </button>
                )}
                {quest.status === 'active' && (
                  <button
                    type="button"
                    className="dialogue-btn dialogue-btn--primary"
                    onClick={() => onTurnIn(quest.id)}
                  >
                    交还委托
                  </button>
                )}
                {quest.status === 'locked' && (
                  <button type="button" className="dialogue-btn" disabled>
                    尚未解锁
                  </button>
                )}
                {quest.status === 'done' && (
                  <button type="button" className="dialogue-btn" disabled>
                    已完成
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
