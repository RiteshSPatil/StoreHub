import { useNavigate, useLocation } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';

// Navigation header bar
export default function TopBar() {
  const { currentUser, isAuthenticated, closeSession } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  function handleSignOut() {
    closeSession();
    navigate('/signin');
  }

  function isActive(path) {
    return location.pathname.startsWith(path);
  }

  function getNavItems() {
    if (!isAuthenticated || !currentUser) return [];

    switch (currentUser.account_role) {
      case 'ADMIN':
        return [
          { path: '/admin/overview', label: 'Dashboard' },
          { path: '/admin/stores', label: 'Stores' },
          { path: '/admin/people', label: 'Users' },
          { path: '/admin/create', label: 'Add New' },
        ];
      case 'USER':
        return [
          { path: '/stores', label: 'Browse Stores' },
          { path: '/account', label: 'My Account' },
        ];
      case 'OWNER':
        return [
          { path: '/my-store', label: 'My Store' },
          { path: '/account', label: 'My Account' },
        ];
      default:
        return [];
    }
  }

  const navItems = getNavItems();

  return (
    <header className="top-bar" id="top-bar">
      <div className="top-bar-inner">
        <div className="brand" onClick={() => navigate('/')} id="brand-logo">
          <span className="brand-icon">◆</span>
          <span className="brand-name">StoreHub</span>
        </div>

        {isAuthenticated && (
          <>
            <nav className="main-nav" id="main-navigation">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  className={`nav-link ${isActive(item.path) ? 'nav-link-active' : ''}`}
                  onClick={() => navigate(item.path)}
                  id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="user-section">
              <div className="user-badge" id="user-badge">
                <span className="user-avatar">
                  {currentUser?.full_name?.charAt(0)?.toUpperCase()}
                </span>
                <div className="user-info">
                  <span className="user-name">{currentUser?.full_name?.split(' ')[0]}</span>
                  <span className="user-role-tag">{currentUser?.account_role}</span>
                </div>
              </div>
              <button
                className="signout-btn"
                onClick={handleSignOut}
                id="signout-button"
              >
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
