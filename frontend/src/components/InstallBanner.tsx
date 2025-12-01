import useAddToHomeScreen from '../hooks/useAddToHomeScreen';

const InstallBanner = () => {
  const { isInstallable, install } = useAddToHomeScreen();
  if (!isInstallable) return null;
  return (
    <div className="install-banner">
      <div>
        <strong>Install Gilas Pilipinas</strong>
        <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>Pin the app to your home screen for quick access.</p>
      </div>
      <button className="primary-btn" onClick={install}>
        Install
      </button>
    </div>
  );
};

export default InstallBanner;

