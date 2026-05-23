export default function OfflinePage() {
  return (
    <div
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: '80px 24px',
        textAlign: 'center',
      }}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        style={{ margin: '0 auto 24px', display: 'block' }}
        aria-hidden="true"
      >
        <path
          d="M24 6C14.06 6 6 14.06 6 24s8.06 18 18 18 18-8.06 18-18S33.94 6 24 6Zm0 4a14 14 0 0 1 13.8 11.64L10.36 32.2A14 14 0 0 1 10 24c0-7.73 6.27-14 14-14Zm0 28a14 14 0 0 1-13.8-11.64l27.44-10.56A14 14 0 0 1 38 24c0 7.73-6.27 14-14 14Z"
          fill="var(--color-hairline)"
        />
      </svg>

      <h1
        style={{
          fontSize: '1.5rem',
          fontWeight: 300,
          letterSpacing: '-0.03em',
          color: 'var(--color-ink)',
          marginBottom: 12,
        }}
      >
        No connection
      </h1>

      <p style={{ fontSize: 15, color: 'var(--color-ink-mute)', marginBottom: 32 }}>
        You are offline. You can still write — your drafts are saved locally
        and will sync when you reconnect.
      </p>

      <a href="/write" className="btn-primary">
        Continue writing
      </a>
    </div>
  );
}
