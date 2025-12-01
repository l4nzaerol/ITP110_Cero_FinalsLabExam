import { Link } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

const NavBar = () => {
  const { user, logout } = useAuthStore();
  const handleLogout = async () => {
    await logout();
  };

  const identityLabel = user?.email || user?.name || '';
  const avatarLetter = identityLabel ? identityLabel.charAt(0).toUpperCase() : '';

  return (
    <header className="nav">
      <div className="nav-brand-section">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">🏀</span>
          <div className="logo-text">
            <span className="logo-main">GILAS</span>
            <span className="logo-sub">PILIPINAS</span>
          </div>
        </Link>
      </div>
      <nav className="nav-links">
        {user ? (
          <>
            <Link to="/dashboard" className="nav-link-item">
              <span className="nav-link-icon">📊</span>
              <span className="nav-link-text">Training Hub</span>
            </Link>
            <Link to="/insights" className="nav-link-item">
              <span className="nav-link-icon">📈</span>
              <span className="nav-link-text">Performance</span>
            </Link>
            <div className="nav-user-section">
              <div className="nav-identity">
                <span className="nav-avatar">{avatarLetter}</span>
                <div className="nav-user-info">
                  <span className="nav-user-email">{user.email}</span>
                  <span className="nav-user-badge">Player</span>
                </div>
              </div>
              <button className="nav-exit-btn" onClick={handleLogout}>
                <span className="exit-icon">↪</span>
                <span>Sign Out</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link-item">
              <span className="nav-link-text">Sign In</span>
            </Link>
            <Link to="/register" className="nav-join-btn">
              <span className="join-icon">+</span>
              <span>Join Squad</span>
            </Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default NavBar;

