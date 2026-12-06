import { useState, type MouseEvent } from 'react';
import './story.css';

/** 单句对白；数据文件落地前的最小回退接口 */
export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface DialogueSceneProps {
  title: string;
  lines: DialogueLine[];
  onDone: () => void;
  onSkip?: () => void;
}

/**
 * 雾境炼金铺 · 对话场景
 * 逐句展示，支持「下一句」按钮与点击面板推进。
 */
export function DialogueScene({ title, lines, onDone, onSkip }: DialogueSceneProps) {
  const [index, setIndex] = useState(0);
  const safeLines = lines.length > 0 ? lines : [{ speaker: '……', text: '（暂无对白）' }];
  const current = safeLines[Math.min(index, safeLines.length - 1)]!;
  const isLast = index >= safeLines.length - 1;

  const advance = () => {
    if (isLast) {
      onDone();
      return;
    }
    setIndex((i) => i + 1);
  };

  const handlePanelClick = (e: MouseEvent) => {
    // 按钮自行处理，避免双重触发
    if ((e.target as HTMLElement).closest('button')) return;
    advance();
  };

  return (
    <section
      className="story-root dialogue-scene"
      onClick={handlePanelClick}
      role="dialog"
      aria-label={title}
    >
      <h2 className="dialogue-scene__title">{title}</h2>

      <div className="dialogue-panel">
        <span className="dialogue-panel__speaker">{current.speaker}</span>
        <p key={index} className="dialogue-panel__text">
          {current.text}
        </p>

        <div className="dialogue-panel__actions">
          {onSkip && !isLast && (
            <button
              type="button"
              className="dialogue-btn dialogue-btn--ghost"
              onClick={(e) => {
                e.stopPropagation();
                onSkip();
              }}
            >
              跳过
            </button>
          )}
          <button
            type="button"
            className="dialogue-btn dialogue-btn--primary"
            onClick={(e) => {
              e.stopPropagation();
              advance();
            }}
          >
            {isLast ? '结束' : '下一句'}
          </button>
        </div>

        <p className="dialogue-progress">
          {index + 1} / {safeLines.length}
        </p>
      </div>
    </section>
  );
}
