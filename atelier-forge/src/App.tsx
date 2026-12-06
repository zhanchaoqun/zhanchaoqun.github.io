import { Codex } from './components/Codex';
import { Combat } from './components/Combat';
import { Dungeon } from './components/Dungeon';
import { Event } from './components/Event';
import { Gear } from './components/Gear';
import { Help } from './components/Help';
import { Hub } from './components/Hub';
import { Inventory } from './components/Inventory';
import { Result } from './components/Result';
import { Story } from './components/Story';
import { TitleScreen } from './components/TitleScreen';
import { Toast } from './components/Toast';
import { Upgrades } from './components/Upgrades';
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
      {screen === 'gear' && <Gear />}
      {screen === 'inventory' && <Inventory />}
      {screen === 'upgrades' && <Upgrades />}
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
