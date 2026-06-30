import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import type { Notification } from '../types';

interface NotificationsPanelProps {
  notifications: Notification[];
  loading: boolean;
  onClose: () => void;
}

function getText(n: Notification) {
  if (n.type === 'like') return 'liked your photo.';
  if (n.type === 'comment') return 'commented on your post.';
  return 'started following you.';
}

function timeAgo(date: string) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days < 1) return 'today';
  if (days === 1) return '1 d';
  return `${days} d`;
}

export default function NotificationsPanel({ notifications, loading, onClose }: NotificationsPanelProps) {
  return (
    <aside className="side-panel notifications-panel" role="dialog" aria-label="Notifications">
      <div className="side-panel-header notifications-panel-header">Notifications</div>
      {loading ? (
        <div className="loading">Loading...</div>
      ) : notifications.length === 0 ? (
        <div className="empty-state">No notifications yet</div>
      ) : (
        <>
          <div className="notifications-section-title">New</div>
          {notifications.map((n) => (
            <div key={n._id} className={`notification-item ${!n.read ? 'unread' : ''}`}>
              <Link to={`/profile/${n.sender.username}`} onClick={onClose}>
                <Avatar src={n.sender.avatar} username={n.sender.username} size={44} />
              </Link>
              <div className="notification-text">
                <Link
                  to={`/profile/${n.sender.username}`}
                  className="notification-username"
                  onClick={onClose}
                >
                  {n.sender.username}
                </Link>{' '}
                {getText(n)}{' '}
                <span className="notification-time">{timeAgo(n.createdAt)}</span>
              </div>
              {n.post?.image && (
                <div className="notification-thumb">
                  <img src={n.post.image} alt="" />
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </aside>
  );
}
