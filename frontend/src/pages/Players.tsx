import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';

interface PlayerRecord {
  id: string;
  name: string;
  rating?: number;
  wins?: number;
  losses?: number;
  gamesPlayed?: number;
}

/**
 * Displays the list of players with basic statistics.  In a complete
 * implementation this page could also allow users to view individual
 * details and create pairs with another player.
 */
export default function Players() {
  const [players, setPlayers] = useState<PlayerRecord[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<{ players: PlayerRecord[] }>('/api/players')
      .then((res) => setPlayers(res.players))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <h3>Players</h3>
      {err && <ErrorBanner message={err} />}
      {players.length === 0 && !err && <p>No players found.</p>}
      {players.map((pl) => (
        <div key={pl.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
          <strong>{pl.name}</strong>
          <div style={{ fontSize: '0.9em', color: '#555' }}>
            Rating: {pl.rating ?? '—'}, Wins: {pl.wins ?? 0}, Losses: {pl.losses ?? 0}, Games: {pl.gamesPlayed ?? 0}
          </div>
        </div>
      ))}
    </div>
  );
}