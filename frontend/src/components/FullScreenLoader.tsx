const FullScreenLoader = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e8f0f8 100%)',
      color: 'var(--text-primary)',
    }}
  >
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--gilas-blue)' }}>GILAS PILIPINAS</div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading your training dashboard…</p>
    </div>
  </div>
);

export default FullScreenLoader;

