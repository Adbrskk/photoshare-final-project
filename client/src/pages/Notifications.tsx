import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import NotificationsPanel from '../components/NotificationsPanel';
import api from '../api/axios';
import type { Post, Notification } from '../types';

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [notifRes, feedRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/posts/feed'),
      ]);
      setNotifications(notifRes.data);
      setPosts(feedRes.data.slice(0, 4));
      await api.put('/notifications/read');
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="notifications-page">
        <NotificationsPanel notifications={notifications} loading={loading} />
        <div className="notifications-backdrop">
          <div className="feed feed--background">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
