import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { useSearch } from '../context/SearchContext';
import { useMessagesBadge } from '../context/MessagesContext';
import { useCreatePost } from '../context/CreatePostContext';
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
  const {
    isOpen: notificationsOpen,
    toggle: toggleNotifications,
    close: closeNotifications,
    unreadCount: notificationsUnreadCount,
  } = useNotifications();
  const { isOpen: searchOpen, toggle: toggleSearch, close: closeSearch } = useSearch();
  const { unreadCount: messagesUnreadCount } = useMessagesBadge();
  const { isOpen: createOpen, toggle: toggleCreate, close: closeCreate } = useCreatePost();
  const navigate = useNavigate();

  const closeSidePanels = () => {
    closeSearch();
    closeNotifications();
    closeCreate();
  };

  const handleSearchToggle = () => {
    closeCreate();
    toggleSearch();
  };

  const handleNotificationsToggle = () => {
    closeCreate();
    toggleNotifications();
  };

  const handleCreateToggle = () => {
    closeSearch();
    closeNotifications();
    toggleCreate();
  };

  return (
    <>
      <aside className="sidebar">
        <NavLink to="/" className="sidebar-logo-link" onClick={closeSidePanels}>
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="sidebar-logo-img" />
        </NavLink>

        <ul className="sidebar-nav">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidePanels}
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
                onClick={closeSidePanels}
              >
                {({ isActive }) => (
                  <>
                    <SidebarIcon icon={item.icon} filled={item.filled} active={isActive} />
                    <span className="sidebar-link-text">
                      {item.label}
                      {item.to === '/messages' && messagesUnreadCount > 0 && (
                        <span className="sidebar-badge sidebar-badge--label">
                          {messagesUnreadCount > 9 ? '9+' : messagesUnreadCount}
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
              <span className="sidebar-link-text">
                Notifications
                {notificationsUnreadCount > 0 && (
                  <span className="sidebar-badge sidebar-badge--label">
                    {notificationsUnreadCount > 9 ? '9+' : notificationsUnreadCount}
                  </span>
                )}
              </span>
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`sidebar-link sidebar-link-btn ${createOpen ? 'active' : ''}`}
              onClick={handleCreateToggle}
            >
              <SidebarIcon icon="icon-createpost" filled="icon-createpost" active={createOpen} />
              <span>Create</span>
            </button>
          </li>

          <li className="sidebar-nav-profile">
            <NavLink
              to={`/profile/${user?.username}`}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={closeSidePanels}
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
            <NavLink to="/" end onClick={closeSidePanels}>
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
            <NavLink to="/explore" onClick={closeSidePanels}>
              <img src="/img/sidebar/icon-explore.svg" alt="" width={24} />
            </NavLink>
          </li>
          <li>
            <NavLink to="/messages" className="mobile-nav-messages" onClick={closeSidePanels}>
              <span className="sidebar-icon-wrap">
                <img src="/img/sidebar/icon-messages.svg" alt="" width={24} />
                {messagesUnreadCount > 0 && (
                  <span className="sidebar-badge sidebar-badge--mobile">
                    {messagesUnreadCount > 9 ? '9+' : messagesUnreadCount}
                  </span>
                )}
              </span>
            </NavLink>
          </li>
          <li>
            <button type="button" className="mobile-nav-btn" onClick={handleNotificationsToggle}>
              <span className="sidebar-icon-wrap">
                <img
                  src={`/img/sidebar/${notificationsOpen ? 'icon-notification-filled' : 'icon-notification'}.svg`}
                  alt="Notifications"
                  width={24}
                />
                {notificationsUnreadCount > 0 && (
                  <span className="sidebar-badge sidebar-badge--mobile">
                    {notificationsUnreadCount > 9 ? '9+' : notificationsUnreadCount}
                  </span>
                )}
              </span>
            </button>
          </li>
          <li>
            <button type="button" className="mobile-nav-btn" onClick={handleCreateToggle}>
              <img src="/img/sidebar/icon-createpost.svg" alt="Create" width={24} />
            </button>
          </li>
          <li>
            <NavLink to={`/profile/${user?.username}`} onClick={closeSidePanels}>
              <Avatar src={user?.avatar} username={user?.username} size={24} />
            </NavLink>
          </li>
        </ul>
      </nav>
    </>
  );
}
