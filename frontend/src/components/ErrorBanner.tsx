import React from 'react';

// Displays an error message in a simple styled banner.  Use this
// component throughout the mini‑app to report API errors or other
// exceptional conditions to the user.

interface ErrorBannerProps {
  message: string;
}

export default function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div
      style={{
        padding: '8px',
        margin: '8px 0',
        backgroundColor: '#ffeeee',
        color: '#b00020',
        border: '1px solid #f5c2c7',
        borderRadius: '4px'
      }}
    >
      {message}
    </div>
  );
}