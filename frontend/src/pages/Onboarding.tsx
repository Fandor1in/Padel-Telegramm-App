import React, { useState } from 'react';
import { api } from '../api/client';
import ErrorBanner from '../components/ErrorBanner';

interface OnboardingProps {
  onJoined: (playerId: string) => void;
}

/**
 * Onboarding component.  When rendered, it displays a button that joins
 * the league by calling the backend.  On success it reports the newly
 * created player ID via the `onJoined` callback.
 */
export default function Onboarding({ onJoined }: OnboardingProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function join() {
    setError(null);
    setLoading(true);
    try {
      const res = await api<{ playerId: string }>('/api/me/join', { method: 'POST' });
      onJoined(res.playerId);
    } catch (e: any) {
      setError(e.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Padel League</h2>
      <p>Welcome!  Join the league to start tracking your matches and standings.</p>
      {error && <ErrorBanner message={error} />}
      <button
        onClick={join}
        disabled={loading}
        style={{ width: '100%', padding: 12, backgroundColor: '#007AFF', color: '#fff', border: 'none', borderRadius: 4 }}
      >
        {loading ? 'Joining…' : 'Join the League'}
      </button>
    </div>
  );
}