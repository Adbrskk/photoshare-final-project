import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { useSearch } from '../context/SearchContext';
import { useMessagesBadge } from '../context/MessagesContext';
import Avatar from './Avatar';

const routeItems = [
  { to: '/explore', label: 'Explore', icon: 'icon-explore', filled: 'icon-explore-filled' },
  { to: '/messages', label: 'Messages', icon: 'icon-messages', filled: 'icon-messages-filled' },
];

function SidebarIcon({ icon, filled, active }: { icon: string; filled: string; active: boolean }) {
  const [src, setSrc] = useState(`/img/sidebar/${active ? filled : icon}.svg`);

  useEffect(() => {
    setSrc(`/img/sidebar/${active ? filled : icon}.svg`);
  }, [active, icon, filled]);

  return (
    <img
      src={src}
      alt=""
      className="sidebar-icon"
      onError={() => setSrc(`/img/sidebar/${icon}.svg`)}
    />
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { isOpen: notificationsOpen, toggle: toggleNotifications, close: closeNotifications } =
    useNotifications();
  const { isOpen: searchOpen, toggle: toggleSearch, close: closeSearch } = useSearch();
  const { unreadCount } = useMessagesBadge();
  const navigate = useNavigate();

  const handleSearchToggle = () => {
    if (!searchOpen) closeNotifications();
    toggleSearch();
  };

  const handleNotificationsToggle = () => {
    if (!notificationsOpen) closeSearch();
    toggleNotifications();
  };

  return (
    <>
      <aside className="sidebar">
        <NavLink to="/" className="sidebar-logo-link">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="sidebar-logo-img" />
        </NavLink>

        <ul className="sidebar-nav">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <SidebarIcon icon="icon-home" filled="icon-home-filled" active={isActive} />
                  <span>Home</span>
                </>
              )}
            </NavLink>
          </li>

          <li>
            <button
              type="button"
              className={`sidebar-link sidebar-link-btn ${searchOpen ? 'active' : ''}`}
              onClick={handleSearchToggle}
            >
              <SidebarIcon icon="icon-search" filled="icon-search-filled" active={searchOpen} />
              <span>Search</span>
            </button>
          </li>

          {routeItems.slice(0, 2).map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <SidebarIcon icon={item.icon} filled={item.filled} active={isActive} />
                    <span className="sidebar-link-text">
                      {item.label}
                      {item.to === '/messages' && unreadCount > 0 && (
                        <span className="sidebar-badge sidebar-badge--label">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}

          <li>
            <button
              type="button"
              className={`sidebar-link sidebar-link-btn ${notificationsOpen ? 'active' : ''}`}
              onClick={handleNotificationsToggle}
            >
              <SidebarIcon
                icon="icon-notification"
                filled="icon-notification-filled"
                active={notificationsOpen}
              />
              <span>Notifications</span>
            </button>
          </li>

          <li>
            <NavLink
              to="/create"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <SidebarIcon icon="icon-createpost" filled="icon-createpost" active={isActive} />
                  <span>Create</span>
                </>
              )}
            </NavLink>
          </li>

          <li className="sidebar-nav-profile">
            <NavLink
              to={`/profile/${user?.username}`}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Avatar src={user?.avatar} username={user?.username} size={24} />
              <span>Profile</span>
            </NavLink>
          </li>
        </ul>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Log out
          </button>
        </div>
      </aside>

      <nav className="mobile-nav">
        <ul>
          <li>
            <NavLink to="/" end>
              <img src="/img/sidebar/icon-home.svg" alt="" width={24} />
            </NavLink>
          </li>
          <li>
            <button type="button" className="mobile-nav-btn" onClick={handleSearchToggle}>
              <img
                src={`/img/sidebar/${searchOpen ? 'icon-search-filled' : 'icon-search'}.svg`}
                alt="Search"
                width={24}
              />
            </button>
          </li>
          <li>
            <NavLink to="/explore">
              <img src="/img/sidebar/icon-explore.svg" alt="" width={24} />
            </NavLink>
          </li>
          <li>
            <NavLink to="/messages" className="mobile-nav-messages">
              <span className="sidebar-icon-wrap">
                <img src="/img/sidebar/icon-messages.svg" alt="" width={24} />
                {unreadCount > 0 && (
                  <span className="sidebar-badge sidebar-badge--mobile">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </span>
            </NavLink>
          </li>
          <li>
            <button type="button" className="mobile-nav-btn" onClick={handleNotificationsToggle}>
              <img
                src={`/img/sidebar/${notificationsOpen ? 'icon-notification-filled' : 'icon-notification'}.svg`}
                alt="Notifications"
                width={24}
              />
            </button>
          </li>
          <li>
            <NavLink to="/create">
              <img src="/img/sidebar/icon-createpost.svg" alt="" width={24} />
            </NavLink>
          </li>
          <li>
            <NavLink to={`/profile/${user?.username}`}>
              <Avatar src={user?.avatar} username={user?.username} size={24} />
            </NavLink>
          </li>
        </ul>
      </nav>
    </>
  );
}
