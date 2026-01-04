import React, { useState } from 'react';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Standings from './pages/Standings';
import Stats from './pages/Stats';
import Pairs from './pages/Pairs';
import Players from './pages/Players';
import AddMatch from './pages/AddMatch';
import Tabs from './components/Tabs';

// Root component for the mini‑app.  It handles the onboarding flow and
// tab‑based navigation between the various pages.  When `playerId` is not
// present, the user is considered new and shown the onboarding screen.

type TabKey = 'home' | 'standings' | 'stats' | 'pairs' | 'players' | 'addMatch';

const tabDefinitions: Record<TabKey, { label: string }> = {
  home: { label: '🏠 Home' },
  standings: { label: '🏆 Standings' },
  stats: { label: '📊 Stats' },
  pairs: { label: '🤝 Pairs' },
  players: { label: '👥 Players' },
  addMatch: { label: '➕ Match' }
};

export default function App() {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  if (!playerId) {
    return <Onboarding onJoined={(id) => setPlayerId(id)} />;
  }

  let page: React.ReactNode;
  switch (activeTab) {
    case 'home':
      page = <Home />;
      break;
    case 'standings':
      page = <Standings />;
      break;
    case 'stats':
      page = <Stats />;
      break;
    case 'pairs':
      page = <Pairs />;
      break;
    case 'players':
      page = <Players />;
      break;
    case 'addMatch':
      page = <AddMatch playerId={playerId} />;
      break;
    default:
      page = <Home />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'auto' }}>{page}</div>
      <Tabs
        activeTab={activeTab}
        tabs={Object.entries(tabDefinitions).map(([key, { label }]) => ({ key: key as TabKey, label }))}
        onChange={(key) => setActiveTab(key as TabKey)}
      />
    </div>
  );
}