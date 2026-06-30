import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import Avatar from './Avatar';

const navItems = [
  { to: '/', label: 'Home', icon: 'icon-home', filled: 'icon-home-filled' },
  { to: '/search', label: 'Search', icon: 'icon-search', filled: 'icon-search-filled' },
  { to: '/explore', label: 'Explore', icon: 'icon-explore', filled: 'icon-explore-filled' },
  { to: '/messages', label: 'Messages', icon: 'icon-messages', filled: 'icon-messages-filled' },
  { to: '/create', label: 'Create', icon: 'icon-createpost', filled: 'icon-createpost' },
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
  const { isOpen: notificationsOpen, toggle: toggleNotifications } = useNotifications();
  const navigate = useNavigate();

  return (
    <>
      <aside className="sidebar">
        <NavLink to="/" className="sidebar-logo-link">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="sidebar-logo-img" />
        </NavLink>
        <ul className="sidebar-nav">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                end={item.to === '/'}
              >
                {({ isActive }) => (
                  <>
                    <SidebarIcon icon={item.icon} filled={item.filled} active={isActive} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              className={`sidebar-link sidebar-link-btn ${notificationsOpen ? 'active' : ''}`}
              onClick={toggleNotifications}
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
          {navItems.slice(0, 4).map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.to === '/'}>
                <img src={`/img/sidebar/${item.icon}.svg`} alt="" width={24} />
              </NavLink>
            </li>
          ))}
          <li>
            <button type="button" className="mobile-nav-btn" onClick={toggleNotifications}>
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
