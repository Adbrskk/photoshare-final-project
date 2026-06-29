import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { Post, User } from '../types';

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [suggestions, setSuggestions] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadFeed();
    loadSuggestions();
  }, []);

  const loadFeed = async () => {
    try {
      const res = await api.get('/posts/feed');
      setPosts(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSuggestions = async () => {
    try {
      const res = await api.get('/search', { params: { q: 'a' } });
      const filtered = res.data
        .filter((u: User) => u.username !== user?.username && !u.isFollowing)
        .slice(0, 5);
      setSuggestions(filtered);
    } catch (err) {
      console.log(err);
    }
  };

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

  const handleFollow = async (userId: string) => {
    try {
      await api.post(`/follow/${userId}`);
      loadSuggestions();
    } catch (err) {
      console.log(err);
    }
  };

  const handlePostFollow = (authorId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        (p.author._id || p.author.id) === authorId
          ? { ...p, isFollowingAuthor: true }
          : p
      )
    );
  };

  const suggestionsBlock = (
    <div className="suggestions-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar src={user?.avatar} username={user?.username} size={56} />
          <div>
            <div className="suggestion-username">{user?.username}</div>
            <div className="suggestion-name">{user?.fullName}</div>
          </div>
        </div>
      </div>
      <div className="suggestions-title">Suggested for you</div>
      {suggestions.map((s) => (
        <div key={s._id || s.id} className="suggestion-item">
          <Link to={`/profile/${s.username}`}>
            <Avatar src={s.avatar} username={s.username} size={32} />
          </Link>
          <div className="suggestion-info">
            <Link to={`/profile/${s.username}`} className="suggestion-username">
              {s.username}
            </Link>
            <div className="suggestion-name">{s.fullName}</div>
          </div>
          <button type="button" className="follow-btn" onClick={() => handleFollow(s._id || s.id || '')}>
            Follow
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <Layout withSuggestions suggestions={suggestionsBlock}>
      <div className="feed">
        {loading ? (
          <div className="loading">Loading...</div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <p>Feed is empty</p>
            <p style={{ marginTop: 8 }}>Follow users or create your first post</p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onLikeToggle={handleLikeToggle}
                onFollowToggle={(authorId, following) => {
                  if (following) handlePostFollow(authorId);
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
    </Layout>
  );
}
