import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationsOverlay from './NotificationsOverlay';
import SearchOverlay from './SearchOverlay';
import PostModalOverlay from './PostModalOverlay';
import CreatePostOverlay from './CreatePostOverlay';
import FeedFooter from './FeedFooter';
import { useSearch } from '../context/SearchContext';
import { useNotifications } from '../context/NotificationsContext';
import { useCreatePost } from '../context/CreatePostContext';

interface LayoutProps {
  children: ReactNode;
  withSuggestions?: boolean;
  suggestions?: ReactNode;
  variant?: 'default' | 'messages' | 'centered';
}

export default function Layout({ children, withSuggestions, suggestions, variant = 'default' }: LayoutProps) {
  const location = useLocation();
  const prevPath = useRef<string | null>(null);
  const { close: closeSearch } = useSearch();
  const { close: closeNotifications } = useNotifications();
  const { close: closeCreate } = useCreatePost();

  useEffect(() => {
    if (prevPath.current !== null && prevPath.current !== location.pathname) {
      closeSearch();
      closeNotifications();
      closeCreate();
    }
    prevPath.current = location.pathname;
  }, [location.pathname, closeSearch, closeNotifications, closeCreate]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main
        className={`main-content ${withSuggestions ? 'with-suggestions' : ''} ${
          variant === 'messages' ? 'main-content--messages' : ''
        } ${variant === 'centered' ? 'main-content--centered' : ''}`}
      >
        <div className="main-content__inner">
          {children}
          {withSuggestions && suggestions && (
            <aside className="feed-suggestions">{suggestions}</aside>
          )}
        </div>
        <FeedFooter />
      </main>
      <SearchOverlay />
      <NotificationsOverlay />
      <PostModalOverlay />
      <CreatePostOverlay />
    </div>
  );
}
