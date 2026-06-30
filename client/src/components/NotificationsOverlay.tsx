import { useEffect, useState } from 'react';
import { useNotifications } from '../context/NotificationsContext';
import NotificationsPanel from './NotificationsPanel';

const ANIMATION_MS = 480;

export default function NotificationsOverlay() {
  const { isOpen, close, notifications, loading } = useNotifications();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setVisible(false);
      const timer = window.setTimeout(() => setVisible(true), 20);
      return () => window.clearTimeout(timer);
    }

    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), ANIMATION_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (!mounted) return null;

  return (
    <div
      className={`side-overlay notifications-overlay ${visible ? 'side-overlay--open notifications-overlay--open' : ''}`}
      role="presentation"
    >
      <button
        type="button"
        className="side-scrim notifications-scrim"
        aria-label="Close notifications"
        onClick={close}
      />
      <NotificationsPanel
        notifications={notifications}
        loading={loading}
        onClose={close}
      />
    </div>
  );
}
