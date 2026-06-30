import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import api from '../api/axios';

interface MessagesContextValue {
  unreadCount: number;
  refreshUnread: () => Promise<void>;
}

const MessagesContext = createContext<MessagesContextValue | null>(null);

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.get('/messages/unread-count');
      setUnreadCount(res.data.count);
    } catch (err) {
      console.log(err);
    }
  }, [token]);

  useEffect(() => {
    refreshUnread();
    const timer = window.setInterval(refreshUnread, 15000);
    return () => window.clearInterval(timer);
  }, [refreshUnread]);

  return (
    <MessagesContext.Provider value={{ unreadCount, refreshUnread }}>
      {children}
    </MessagesContext.Provider>
  );
}

export function useMessagesBadge() {
  const ctx = useContext(MessagesContext);
  if (!ctx) {
    throw new Error('useMessagesBadge must be used within MessagesProvider');
  }
  return ctx;
}
