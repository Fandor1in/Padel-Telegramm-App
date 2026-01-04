import React from 'react';

/**
 * Home page showing the league rules and a welcome message.
 */
export default function Home() {
  return (
    <div style={{ padding: 16 }}>
      <h3>League Rules</h3>
      <ol>
        <li>Report matches promptly so standings stay current.</li>
        <li>Opponent pairs must confirm results before they become official.</li>
        <li>Sets are played to 6 games with a tiebreak at 6–6.</li>
        <li>Be fair and respect your opponents on and off the court.</li>
      </ol>
    </div>
  );
}