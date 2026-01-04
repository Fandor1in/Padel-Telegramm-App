import React from 'react';

// Tabs component for bottom navigation.  It accepts an array of tabs,
// the currently active tab key, and a callback when the user selects
// another tab.  The component is intentionally simple and does not
// handle any special styling beyond a basic active state.

export interface TabDef<K extends string> {
  key: K;
  label: string;
}

interface TabsProps<K extends string> {
  tabs: TabDef<K>[];
  activeTab: K;
  onChange: (tab: K) => void;
}

export default function Tabs<K extends string>({ tabs, activeTab, onChange }: TabsProps<K>) {
  return (
    <nav
      style={{
        display: 'flex',
        borderTop: '1px solid #ddd',
        backgroundColor: '#f9f9f9'
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            style={{
              flex: 1,
              padding: '12px 0',
              border: 'none',
              background: 'none',
              fontWeight: isActive ? 'bold' : 'normal',
              color: isActive ? '#007AFF' : '#333',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}