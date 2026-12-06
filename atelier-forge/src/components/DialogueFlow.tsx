import { DialogueScene } from './DialogueScene';
import { useGame } from '../game/store';

export function DialogueFlow() {
  const dialogue = useGame((s) => s.dialogue);
  const finishDialogue = useGame((s) => s.finishDialogue);

  if (!dialogue) return null;

  return (
    <DialogueScene
      title={dialogue.title}
      lines={dialogue.lines}
      onDone={finishDialogue}
      onSkip={finishDialogue}
    />
  );
}
