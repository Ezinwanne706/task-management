'use client';

import { useEffect } from 'react';

/**
 * Catches errors thrown in the root layout itself, where `app/error.tsx`
 * cannot render. Must ship its own <html>/<body>.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global error:', error.digest ?? error.message);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.5rem',
            padding: '1.5rem',
            textAlign: 'center',
            backgroundColor: '#ffffff',
          }}
        >
          <div style={{ fontSize: '3rem' }}>⚠️</div>

          <h1
            style={{
              fontSize: '1.875rem',
              fontWeight: 600,
              margin: 0,
              color: '#111827',
            }}
          >
            The portal failed to start
          </h1>

          <p
            style={{
              maxWidth: '32rem',
              color: '#6b7280',
              margin: 0,
              fontSize: '0.875rem',
              lineHeight: '1.5',
            }}
          >
            Reload the page. If this persists, quote the reference below to
            support.
          </p>

          {error.digest && (
            <code
              style={{
                fontSize: '0.75rem',
                color: '#6b7280',
                backgroundColor: '#f3f4f6',
                padding: '0.5rem 0.75rem',
                borderRadius: '0.25rem',
                fontFamily: 'monospace',
                marginTop: '0.5rem',
              }}
            >
              {error.digest}
            </code>
          )}

          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 2rem',
              borderRadius: '1rem',
              border: 'none',
              background: '#000000',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = '#1f2937';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = '#000000';
            }}
            onMouseDown={(e) => {
              (e.target as HTMLButtonElement).style.transform = 'scale(0.95)';
            }}
            onMouseUp={(e) => {
              (e.target as HTMLButtonElement).style.transform = 'scale(1)';
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}