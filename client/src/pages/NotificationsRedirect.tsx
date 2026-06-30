import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationsContext';

export default function NotificationsRedirect() {
  const { open } = useNotifications();

  useEffect(() => {
    open();
  }, [open]);

  return <Navigate to="/" replace />;
}
