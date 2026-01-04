import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';

interface PairRecord {
  id: string;
  name: string;
  players: string[];
}

/**
 * Displays the list of existing pairs.  In a complete implementation this
 * page would also allow users to create a new pair with an existing player
 * or invite a new player by Telegram username.  Those features are
 * intentionally left as exercises for expansion.
 */
export default function Pairs() {
  const [pairs, setPairs] = useState<PairRecord[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<{ pairs: PairRecord[] }>('/api/pairs')
      .then((res) => setPairs(res.pairs))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div style={{ padding: 16 }}>
      <h3>Pairs</h3>
      {err && <ErrorBanner message={err} />}
      {pairs.length === 0 && !err && <p>No pairs found.</p>}
      {pairs.map((p) => (
        <div key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
          <strong>{p.name}</strong>
          <div style={{ fontSize: '0.9em', color: '#555' }}>
            Players: {p.players.join(', ')}
          </div>
        </div>
      ))}
      <p style={{ marginTop: 16, color: '#888' }}>
        Creating pairs and inviting players will be available in future versions.
      </p>
    </div>
  );
}