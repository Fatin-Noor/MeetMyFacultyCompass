import {
  useEffect,
  useRef,
  useState,
  Avatar,
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  Compass,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  UserRound,
  X,
  api,
  cx,
  useAuth,
  useTheme
} from './PageDependencies.js';
import navGroups from './navigation.js';
import DashboardPage from '../pages/DashboardPage.jsx';
import FacultyDiscoveryPage from '../pages/FacultyDiscoveryPage.jsx';
import LearningHubPage from '../pages/LearningHubPage.jsx';
import AcademicCommunityPage from '../pages/AcademicCommunityPage.jsx';
import AcademicSupportPage from '../pages/AcademicSupportPage.jsx';
import AcademicProgressPage from '../pages/AcademicProgressPage.jsx';
import PrivateReviewsPage from '../pages/PrivateReviewsPage.jsx';
import NotificationsPage from '../pages/NotificationsPage.jsx';
import ProfileSettingsPage from '../pages/ProfileSettingsPage.jsx';
import AdministrationPage from '../pages/AdministrationPage.jsx';

const LEGACY_ROUTE_MAP = {
  overview: { page: 'dashboard' },
  dashboard: { page: 'dashboard' },
  discovery: { page: 'discovery' },
  faculty: { page: 'discovery', tab: 'browse' },
  network: { page: 'discovery', tab: 'browse' },
  smartfaculty: { page: 'discovery', tab: 'smart' },
  courses: { page: 'discovery', tab: 'courses' },
  learning: { page: 'learning' },
  resources: { page: 'learning', tab: 'resources' },
  smartcourse: { page: 'learning', tab: 'smart' },
  community: { page: 'community' },
  forum: { page: 'community', tab: 'discussions' },
  announcements: { page: 'community', tab: 'announcements' },
  anonymous: { page: 'community', tab: 'anonymous' },
  support: { page: 'support' },
  concerns: { page: 'support', tab: 'requests' },
  cases: { page: 'support', tab: 'responses' },
  meetings: { page: 'support', tab: 'meetings' },
  progress: { page: 'progress' },
  reviews: { page: 'reviews' },
  notifications: { page: 'notifications' },
  profile: { page: 'profile', tab: 'profile' },
  settings: { page: 'profile', tab: 'settings' },
  admin: { page: 'admin' }
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [page, setPage] = useState('dashboard');
  const [subTab, setSubTab] = useState(null);
  const [routeContext, setRouteContext] = useState(null);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('mmc_sidebar_collapsed') === 'true');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const navigate = (target, tab = null, context = null) => {
    if (!target) return;
    if (typeof target === 'object') {
      const mapped = LEGACY_ROUTE_MAP[target.page] || { page: target.page };
      const resolvedPage = mapped.page === 'admin' && user?.role !== 'admin' ? 'dashboard' : mapped.page;
      setPage(resolvedPage);
      setSubTab(target.tab || mapped.tab || null);
      setRouteContext(target.context || null);
      setMobileOpen(false);
      return;
    }
    const mapped = LEGACY_ROUTE_MAP[target] || { page: target };
    const resolvedPage = mapped.page === 'admin' && user?.role !== 'admin' ? 'dashboard' : mapped.page;
    setPage(resolvedPage);
    setSubTab(tab || mapped.tab || null);
    setRouteContext(context);
    setMobileOpen(false);
  };

  const loadNotificationsSummary = async () => {
    try {
      const { data } = await api.get('/notifications');
      setUnreadCount(data.unread || 0);
      setRecentNotifications((data.notifications || []).slice(0, 5));
    } catch {
      // Keep topbar badge graceful if notifications endpoint fails or demo mode omits it.
    }
  };

  useEffect(() => {
    loadNotificationsSummary();
    const navHandler = (e) => navigate(e.detail);
    const notifHandler = () => loadNotificationsSummary();
    window.addEventListener('mmc-navigate', navHandler);
    window.addEventListener('mmc-notifications-updated', notifHandler);
    return () => {
      window.removeEventListener('mmc-navigate', navHandler);
      window.removeEventListener('mmc-notifications-updated', notifHandler);
    };
  }, [user?.id, user?.role]);

  useEffect(() => {
    const closeMenus = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', closeMenus);
    return () => document.removeEventListener('mousedown', closeMenus);
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem('mmc_sidebar_collapsed', String(next));
    } catch {
      // Ignore storage errors.
    }
  };

  const activeItem = navGroups.flatMap((g) => g.items).find((i) => i.id === page);
  const roleLabel =
    user.role === 'admin' ? 'Administrator' : user.role === 'faculty' ? 'Faculty' : 'Student';

  const markQuickRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      loadNotificationsSummary();
    } catch {
      // Ignore errors in quick popover.
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <DashboardPage navigate={navigate} />;
      case 'discovery':
        return <FacultyDiscoveryPage initialTab={subTab} navigate={navigate} />;
      case 'learning':
        return <LearningHubPage initialTab={subTab} routeContext={routeContext} navigate={navigate} />;
      case 'community':
        return <AcademicCommunityPage initialTab={subTab} navigate={navigate} />;
      case 'support':
        return <AcademicSupportPage initialTab={subTab} routeContext={routeContext} navigate={navigate} />;
      case 'progress':
        return <AcademicProgressPage navigate={navigate} />;
      case 'reviews':
        return <PrivateReviewsPage />;
      case 'notifications':
        return <NotificationsPage navigate={navigate} onSync={loadNotificationsSummary} />;
      case 'profile':
        return <ProfileSettingsPage initialTab={subTab} />;
      case 'admin':
        return user.role === 'admin' ? <AdministrationPage initialTab={subTab} /> : <DashboardPage navigate={navigate} />;
      default:
        return <DashboardPage navigate={navigate} />;
    }
  };

  return (
    <div className={cx('app-shell', collapsed && 'sidebar-collapsed')}>
      <aside className={cx('sidebar', collapsed && 'collapsed', mobileOpen && 'sidebar-open')}>
        <div className="sidebar-brand">
          <button
            type="button"
            className="brand-btn"
            onClick={() => navigate('dashboard')}
            title="MeetMyFaculty Compass"
          >
            <div className="brand-mark">
              <Compass size={20} />
            </div>
            {!collapsed && (
              <div className="brand-text">
                <b>MeetMyFaculty</b>
                <small>COMPASS SAAS</small>
              </div>
            )}
          </button>

          <button
            type="button"
            className="collapse-btn icon-btn"
            onClick={toggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          <button
            type="button"
            className="mobile-close icon-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(user.role));
            if (!visibleItems.length) return null;
            return (
              <div className="nav-group" key={group.title}>
                {!collapsed && <div className="nav-group-label">{group.title}</div>}
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isSelected = page === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => navigate(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={cx('nav-item', isSelected && 'selected')}
                    >
                      <Icon size={18} />
                      {!collapsed && <span className="nav-item-label">{item.label}</span>}
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className={cx('nav-badge', collapsed && 'nav-badge-dot')}>
                          {collapsed ? '' : unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                      {isSelected && <span className="nav-indicator" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <Avatar name={user.name} src={user.profilePicture} size="sm" />
            {!collapsed && (
              <div className="sidebar-user-info">
                <b>{user.name}</b>
                <small>{user.department || roleLabel}</small>
              </div>
            )}
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="icon-btn logout-btn"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu icon-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <span>MeetMyFaculty</span>
              <b>/</b>
              <strong>{activeItem?.label || 'Dashboard'}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="role-pill">{roleLabel}</span>

            <button
              type="button"
              className="topbar-icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="popover-anchor" ref={notifRef}>
              <button
                type="button"
                className="topbar-icon-btn"
                onClick={() => setNotifOpen((o) => !o)}
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="topbar-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
                )}
              </button>

              {notifOpen && (
                <div className="dropdown-card notif-popover">
                  <div className="dropdown-head">
                    <b>Notifications</b>
                    <span>{unreadCount} unread</span>
                  </div>
                  <div className="notif-popover-list">
                    {recentNotifications.length ? (
                      recentNotifications.map((n) => (
                        <div
                          key={n._id}
                          className={cx('notif-popover-item', !n.readAt && 'unread')}
                        >
                          <div className="notif-popover-copy">
                            <b>{n.title}</b>
                            <small>{n.message}</small>
                          </div>
                          {!n.readAt && (
                            <button
                              type="button"
                              className="icon-btn"
                              title="Mark as read"
                              onClick={() => markQuickRead(n._id)}
                            >
                              <CheckCheck size={14} />
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="dropdown-empty">No recent notifications.</div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="dropdown-footer-btn"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('notifications');
                    }}
                  >
                    Open Notification Center
                  </button>
                </div>
              )}
            </div>

            <div className="popover-anchor" ref={profileRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-expanded={profileMenuOpen}
              >
                <Avatar name={user.name} src={user.profilePicture} size="xs" />
                <span className="profile-trigger-name">{user.name?.split(' ')[0] || 'Account'}</span>
                <ChevronDown size={14} />
              </button>

              {profileMenuOpen && (
                <div className="dropdown-card profile-dropdown">
                  <div className="profile-dropdown-head">
                    <b>{user.name}</b>
                    <small>{user.email}</small>
                    <span className="role-pill">{roleLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('profile', 'profile');
                    }}
                  >
                    <UserRound size={15} />
                    <span>My Profile</span>
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('profile', 'settings');
                    }}
                  >
                    <Settings size={15} />
                    <span>Account Settings</span>
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('support', 'meetings');
                    }}
                  >
                    <CalendarDays size={15} />
                    <span>My Meetings</span>
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => toggleTheme()}
                  >
                    {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                    <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  </button>
                  <div className="dropdown-divider" />
                  <button type="button" className="dropdown-item danger" onClick={logout}>
                    <LogOut size={15} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-wrap">
          {renderPage()}
          <footer className="app-footer">
            <span>© {new Date().getFullYear()} MeetMyFaculty Compass · University Academic Platform</span>
            <span>Role-based academic collaboration, support & discovery</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
