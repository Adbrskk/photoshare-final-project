import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationsContext';
import { useSearch } from '../context/SearchContext';
import { useCreatePost } from '../context/CreatePostContext';

const footerLinks = [
  { to: '/', label: 'Home' },
  { label: 'Search', action: 'search' as const },
  { to: '/explore', label: 'Explore' },
  { to: '/messages', label: 'Messages' },
  { label: 'Notifications', action: 'notifications' as const },
  { label: 'Create', action: 'create' as const },
];

export default function FeedFooter() {
  const { toggle: toggleNotifications } = useNotifications();
  const { toggle: toggleSearch } = useSearch();
  const { open: openCreate } = useCreatePost();

  return (
    <footer className="feed-footer">
      <nav className="feed-footer-nav">
        {footerLinks.map((item) =>
          item.action === 'notifications' ? (
            <button
              key={item.label}
              type="button"
              className="feed-footer-link"
              onClick={toggleNotifications}
            >
              {item.label}
            </button>
          ) : item.action === 'search' ? (
            <button
              key={item.label}
              type="button"
              className="feed-footer-link"
              onClick={toggleSearch}
            >
              {item.label}
            </button>
          ) : item.action === 'create' ? (
            <button
              key={item.label}
              type="button"
              className="feed-footer-link"
              onClick={openCreate}
            >
              {item.label}
            </button>
          ) : (
            <Link key={item.to} to={item.to!} className="feed-footer-link">
              {item.label}
            </Link>
          )
        )}
      </nav>
      <p className="feed-footer-copy">© 2024 ICHgram</p>
    </footer>
  );
}
