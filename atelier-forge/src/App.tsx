import { Codex } from './components/Codex';
import { Combat } from './components/Combat';
import { DialogueFlow } from './components/DialogueFlow';
import { Dungeon } from './components/Dungeon';
import { Event } from './components/Event';
import { Help } from './components/Help';
import { Hub } from './components/Hub';
import { Inventory } from './components/Inventory';
import { Investigate } from './components/Investigate';
import { Quests } from './components/Quests';
import { Result } from './components/Result';
import { Story } from './components/Story';
import { TitleScreen } from './components/TitleScreen';
import { Toast } from './components/Toast';
import { Workshop } from './components/Workshop';
import { useGame } from './game/store';

export default function App() {
  const screen = useGame((s) => s.screen);

  return (
    <div className="app-shell">
      {screen === 'title' && <TitleScreen />}
      {screen === 'hub' && <Hub />}
      {screen === 'workshop' && <Workshop />}
      {screen === 'codex' && <Codex />}
      {screen === 'inventory' && <Inventory />}
      {screen === 'quests' && <Quests />}
      {screen === 'investigate' && <Investigate />}
      {screen === 'dialogue' && <DialogueFlow />}
      {screen === 'help' && <Help />}
      {screen === 'story' && <Story />}
      {screen === 'dungeon' && <Dungeon />}
      {screen === 'combat' && <Combat />}
      {screen === 'event' && <Event />}
      {screen === 'result' && <Result />}
      <Toast />
    </div>
  );
}
