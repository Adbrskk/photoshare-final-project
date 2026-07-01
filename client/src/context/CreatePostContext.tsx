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
import { usePostModal } from './PostModalContext';

interface CreatePostContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

const CreatePostContext = createContext<CreatePostContextValue | null>(null);

export function CreatePostProvider({ children }: { children: ReactNode }) {
  const { close: closeNotifications } = useNotifications();
  const { close: closeSearch } = useSearch();
  const { closePost } = usePostModal();
  const [isOpen, setIsOpen] = useState(false);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const open = useCallback(() => {
    closeSearch();
    closeNotifications();
    closePost();
    setIsOpen(true);
  }, [closeNotifications, closePost, closeSearch]);

  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      if (!prev) {
        closeSearch();
        closeNotifications();
        closePost();
      }
      return !prev;
    });
  }, [closeNotifications, closePost, closeSearch]);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, close]);

  return (
    <CreatePostContext.Provider value={{ isOpen, open, close, toggle }}>
      {children}
    </CreatePostContext.Provider>
  );
}

export function useCreatePost() {
  const ctx = useContext(CreatePostContext);
  if (!ctx) {
    throw new Error('useCreatePost must be used within CreatePostProvider');
  }
  return ctx;
}
