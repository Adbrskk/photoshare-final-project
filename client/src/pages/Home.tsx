import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import FeedFooter from '../components/FeedFooter';
import api from '../api/axios';
import type { Post } from '../types';

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const loadFeed = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/posts/feed');
      setPosts(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed, location.key]);

  const handleLikeToggle = (postId: string, liked: boolean) => {
    setPosts((prev) =>
      prev.map((p) =>
        p._id === postId
          ? {
              ...p,
              isLiked: liked,
              likesCount: (p.likesCount || 0) + (liked ? 1 : -1),
            }
          : p
      )
    );
  };

  const handlePostFollow = async () => {
    await loadFeed(true);
  };

  return (
    <Layout>
      <div className="home-page">
        <div className="feed feed--grid">
          {loading ? (
            <div className="loading feed-loading">Loading...</div>
          ) : posts.length === 0 ? (
            <div className="empty-state feed-empty">
              <p>Feed is empty</p>
              <p style={{ marginTop: 8 }}>Follow users to see their posts</p>
            </div>
          ) : (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onLikeToggle={handleLikeToggle}
                  onFollowToggle={(_authorId, following) => {
                    if (following) handlePostFollow();
                  }}
                  onDelete={(postId) => setPosts((prev) => prev.filter((p) => p._id !== postId))}
                />
              ))}
              <div className="feed-end">
                <img src="/img/illo-confirm-refresh-light.png" alt="" />
                <h3>You&apos;ve seen all the updates</h3>
                <p>You have viewed all new publications.</p>
              </div>
            </>
          )}
        </div>
        <FeedFooter />
      </div>
    </Layout>
  );
}
