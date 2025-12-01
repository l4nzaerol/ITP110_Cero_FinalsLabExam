import useOnlineStatus from '../hooks/useOnlineStatus';

const OfflineRibbon = () => {
  const online = useOnlineStatus();
  if (online) return null;
  return <div className="offline-ribbon">Offline mode — showing cached rituals</div>;
};

export default OfflineRibbon;

