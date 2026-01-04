import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';

interface PairRecord {
  id: string;
  name: string;
}

interface SetScore {
  setNo: number;
  p1: number;
  p2: number;
}

interface AddMatchProps {
  playerId: string;
}

export default function AddMatch({ playerId }: AddMatchProps) {
  const [pairs, setPairs] = useState<PairRecord[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [pair1Id, setPair1Id] = useState('');
  const [pair2Id, setPair2Id] = useState('');
  const [setScores, setSetScores] = useState<SetScore[]>([
    { setNo: 1, p1: 0, p2: 0 }
  ]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    // Load available pairs for selection.  The backend returns an array of records
    // with `id` and `name` fields.  Errors are shown using the error banner.
    api<{ pairs: PairRecord[] }>('/api/pairs')
      .then((res) => setPairs(res.pairs))
      .catch((e) => setErr(e.message));
  }, []);

  function addSet() {
    if (setScores.length >= 5) return;
    setSetScores([
      ...setScores,
      { setNo: setScores.length + 1, p1: 0, p2: 0 }
    ]);
  }

  function updateSet(idx: number, field: 'p1' | 'p2', value: number) {
    setSetScores((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)));
  }

  async function submit() {
    setErr(null);
    setSuccessMsg(null);
    if (!pair1Id || !pair2Id) {
      setErr('Please select both pairs');
      return;
    }
    if (pair1Id === pair2Id) {
      setErr('A pair cannot play against itself');
      return;
    }
    setLoading(true);
    try {
      const body = {
        pair1Id,
        pair2Id,
        initiatedByPlayerId: playerId,
        setScores: setScores.map((s) => ({ setNo: s.setNo, p1: s.p1, p2: s.p2 }))
      };
      const res = await api<{ matchId: string; status: string }>('/api/matches', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      setSuccessMsg(`Match reported! ID: ${res.matchId}, status: ${res.status}`);
      // Reset form
      setPair1Id('');
      setPair2Id('');
      setSetScores([{ setNo: 1, p1: 0, p2: 0 }]);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h3>Report a Match</h3>
      {err && <ErrorBanner message={err} />}
      {successMsg && (
        <div
          style={{
            padding: '8px',
            margin: '8px 0',
            backgroundColor: '#e6ffed',
            color: '#266e2c',
            border: '1px solid #b7eb8f',
            borderRadius: '4px'
          }}
        >
          {successMsg}
        </div>
      )}
      <div style={{ marginBottom: 12 }}>
        <label>
          Your Pair:
          <select
            value={pair1Id}
            onChange={(e) => setPair1Id(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: 4 }}
          >
            <option value="">-- Select pair --</option>
            {pairs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ marginBottom: 12 }}>
        <label>
          Opponent Pair:
          <select
            value={pair2Id}
            onChange={(e) => setPair2Id(e.target.value)}
            style={{ display: 'block', width: '100%', padding: '8px', marginTop: 4 }}
          >
            <option value="">-- Select pair --</option>
            {pairs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <h4>Set Scores</h4>
        {setScores.map((setScore, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: 8 }}>
            <span style={{ width: 40 }}>Set {setScore.setNo}</span>
            <input
              type="number"
              min={0}
              max={7}
              value={setScore.p1}
              onChange={(e) => updateSet(idx, 'p1', Number(e.target.value))}
              style={{ flex: 1, padding: '4px' }}
            />
            <span>–</span>
            <input
              type="number"
              min={0}
              max={7}
              value={setScore.p2}
              onChange={(e) => updateSet(idx, 'p2', Number(e.target.value))}
              style={{ flex: 1, padding: '4px' }}
            />
          </div>
        ))}
        {setScores.length < 5 && (
          <button onClick={addSet} style={{ marginTop: 8 }}>
            Add Set
          </button>
        )}
      </div>
      <button
        onClick={submit}
        disabled={loading}
        style={{ marginTop: 16, width: '100%', padding: '10px', backgroundColor: '#007AFF', color: '#fff', border: 'none', borderRadius: 4 }}
      >
        {loading ? 'Submitting…' : 'Submit'}
      </button>
    </div>
  );
}