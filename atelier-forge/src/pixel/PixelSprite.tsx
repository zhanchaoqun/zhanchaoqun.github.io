import { useEffect, useRef } from 'react';
import { PALETTE, PLAYER_IDLE, gridForEnemy } from './sprites';

type Anim = 'idle' | 'attack' | 'hurt' | 'guard' | 'heal';

interface Props {
  kind: 'player' | 'enemy';
  enemyId?: string;
  anim?: Anim;
  scale?: number;
  flip?: boolean;
  className?: string;
}

export function PixelSprite({
  kind,
  enemyId,
  anim = 'idle',
  scale = 4,
  flip = false,
  className = '',
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const grid = kind === 'player' ? PLAYER_IDLE : gridForEnemy(enemyId ?? 'default');
    const size = grid.length;
    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = grid[y][x];
        if (!idx) continue;
        ctx.fillStyle = PALETTE[idx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, [kind, enemyId]);

  return (
    <div className={`pixel-sprite pixel-sprite--${anim} ${className}`.trim()} aria-hidden>
      <canvas
        ref={ref}
        className="pixel-sprite__canvas"
        style={{
          width: 16 * scale,
          height: 16 * scale,
          transform: flip ? 'scaleX(-1)' : undefined,
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
}
