import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useNotifications } from './NotificationsContext';
import { useSearch } from './SearchContext';

interface PostModalContextValue {
  isOpen: boolean;
  postId: string | null;
  openPost: (id: string) => void;
  closePost: () => void;
}

const PostModalContext = createContext<PostModalContextValue | null>(null);

export function PostModalProvider({ children }: { children: ReactNode }) {
  const { close: closeNotifications } = useNotifications();
  const { close: closeSearch } = useSearch();
  const [isOpen, setIsOpen] = useState(false);
  const [postId, setPostId] = useState<string | null>(null);

  const openPost = useCallback(
    (id: string) => {
      closeSearch();
      closeNotifications();
      setPostId(id);
      setIsOpen(true);
    },
    [closeNotifications, closeSearch]
  );

  const closePost = useCallback(() => {
    setIsOpen(false);
    setPostId(null);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePost();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closePost]);

  return (
    <PostModalContext.Provider value={{ isOpen, postId, openPost, closePost }}>
      {children}
    </PostModalContext.Provider>
  );
}

export function usePostModal() {
  const ctx = useContext(PostModalContext);
  if (!ctx) {
    throw new Error('usePostModal must be used within PostModalProvider');
  }
  return ctx;
}
