import PageShell from '../components/PageShell';
import useAddToHomeScreen from '../hooks/useAddToHomeScreen';

const LandingPage = () => {
  const { isInstallable, install } = useAddToHomeScreen();

  const hero = (
    <section className="hero">
      <div className="gradient-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <h1 className="hero-headline" style={{ position: 'relative' }}>GILAS PILIPINAS</h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginTop: '1rem', marginBottom: '2rem', fontWeight: 400 }}>
          Basketball training management for champions. Track your drills, manage your practice schedule, and elevate your game to the next level.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
          <span style={{ padding: '0.5rem 1rem', background: 'var(--gilas-blue)', color: 'var(--gilas-white)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>🏀 Shooting Drills</span>
          <span style={{ padding: '0.5rem 1rem', background: 'var(--gilas-blue)', color: 'var(--gilas-white)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>🛡️ Defense Training</span>
          <span style={{ padding: '0.5rem 1rem', background: 'var(--gilas-blue)', color: 'var(--gilas-white)', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600 }}>💪 Conditioning</span>
        </div>
        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            type="button"
            className="primary-btn"
            style={{ padding: '0.8rem 1.6rem', alignSelf: 'center' }}
            onClick={() => {
              if (isInstallable) {
                install();
              } else {
                alert('Use your browser menu (⋮) > Install app to pin Gilas Pilipinas.');
              }
            }}
          >
            Install App
          </button>
          {!isInstallable && (
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Tip: open in Chrome/Edge and use the browser install option if the prompt doesn't appear.
            </span>
          )}
        </div>
      </div>
    </section>
  );

  return <PageShell hero={hero}><div /></PageShell>;
};

export default LandingPage;

