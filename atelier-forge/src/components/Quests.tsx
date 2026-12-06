import { COMMISSIONS, MATERIALS, RECIPES } from '../data/content';
import { getCommissionMissing, useGame } from '../game/store';
import type { QuestItem, QuestStatus } from './QuestBoard';
import { QuestBoard } from './QuestBoard';

export function Quests() {
  const state = useGame();
  const setScreen = useGame((s) => s.setScreen);
  const acceptCommission = useGame((s) => s.acceptCommission);
  const claimCommission = useGame((s) => s.claimCommission);

  const quests: QuestItem[] = COMMISSIONS.map((c) => {
    let status: QuestStatus = 'locked';
    if (state.completedCommissions.includes(c.id)) status = 'done';
    else if (state.chapter >= c.minChapter) {
      const accepted = Boolean(state.flags[`commission_accepted_${c.id}`]);
      const missing = getCommissionMissing(state, c.id);
      if (accepted || missing.length === 0 || c.rewardRecipe) {
        status = accepted || missing.length === 0 ? 'active' : 'available';
      } else status = 'available';
      if (c.rewardRecipe && !accepted && !state.unlockedRecipes.includes(c.rewardRecipe)) {
        status = 'available';
      }
    }

    const rewardBits: string[] = [];
    if (c.rewardRecipe) {
      rewardBits.push(`配方「${RECIPES.find((r) => r.id === c.rewardRecipe)?.name}」`);
    }
    if (c.rewardMaterials) {
      for (const [id, n] of Object.entries(c.rewardMaterials)) {
        rewardBits.push(`${MATERIALS[id].name} x${n}`);
      }
    }

    const objectives: string[] = [];
    if (c.requireCraft) {
      objectives.push(`炼成并交付「${RECIPES.find((r) => r.id === c.requireCraft)?.name}」`);
    }
    if (c.requireGather) {
      objectives.push(
        `收集 ${MATERIALS[c.requireGather.materialId].name} x${c.requireGather.amount}`,
      );
    }
    if (c.requireDefeat) objectives.push(`击败指定敌人`);
    if (c.requireDungeonClear) objectives.push('完成一次雾廊短途');

    return {
      id: c.id,
      title: c.title,
      summary: c.blurb,
      giver: c.npc,
      stage: `第 ${c.minChapter} 章起`,
      status,
      objectivesText: objectives,
      rewardText: rewardBits.join(' · ') || '人情往来',
    };
  });

  return (
    <QuestBoard
      quests={quests}
      onAccept={acceptCommission}
      onTurnIn={claimCommission}
      onBack={() => setScreen('hub')}
    />
  );
}
