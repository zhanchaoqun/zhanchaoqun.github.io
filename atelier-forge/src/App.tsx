import { Combat } from './components/Combat';
import { Dungeon } from './components/Dungeon';
import { Hub } from './components/Hub';
import { Inventory } from './components/Inventory';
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
      {screen === 'inventory' && <Inventory />}
      {screen === 'story' && <Story />}
      {screen === 'dungeon' && <Dungeon />}
      {screen === 'combat' && <Combat />}
      {screen === 'result' && <Result />}
      <Toast />
    </div>
  );
}
