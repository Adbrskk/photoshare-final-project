import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePostModal } from '../context/PostModalContext';
import type { User, Post } from '../types';

type ListType = 'followers' | 'following' | null;

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const { openPost } = usePostModal();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [listType, setListType] = useState<ListType>(null);
  const [listUsers, setListUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, [username]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const searchRes = await api.get('/search', { params: { q: username } });
      const found = searchRes.data.find((u: User) => u.username === username);
      if (!found) {
        setProfile(null);
        return;
      }

      const profileRes = await api.get(`/users/${found._id || found.id}`);
      setProfile(profileRes.data);

      const postsRes = await api.get(`/posts/user/${found._id || found.id}`);
      setPosts(postsRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!profile) return;
    try {
      const res = await api.post(`/follow/${profile._id || profile.id}`);
      setProfile({
        ...profile,
        isFollowing: res.data.following,
        followersCount: (profile.followersCount || 0) + (res.data.following ? 1 : -1),
      });
    } catch (err) {
      console.log(err);
    }
  };

  const openList = async (type: ListType) => {
    if (!profile || !type) return;
    const userId = profile._id || profile.id;
    try {
      const res = await api.get(`/follow/${userId}/${type}`);
      setListUsers(res.data);
      setListType(type);
    } catch (err) {
      console.log(err);
    }
  };

  const isOwnProfile = currentUser?.username === username;

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (!profile) return <Layout><div className="empty-state">User not found</div></Layout>;

  return (
    <Layout>
      <div style={{ width: '100%', maxWidth: 935 }}>
        <div className="profile-header">
          <Avatar src={profile.avatar} username={profile.username} size={150} />
          <div className="profile-info">
            <h2>
              {profile.username}
              {isOwnProfile ? (
                <button type="button" className="profile-btn" onClick={() => navigate('/edit-profile')}>
                  Edit profile
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={`profile-btn ${profile.isFollowing ? '' : 'primary'}`}
                    onClick={handleFollow}
                  >
                    {profile.isFollowing ? 'Unfollow' : 'Follow'}
                  </button>
                  <button
                    type="button"
                    className="profile-btn"
                    onClick={() => navigate(`/messages?user=${profile._id || profile.id}`)}
                  >
                    Message
                  </button>
                </>
              )}
            </h2>
            <div className="profile-stats">
              <span><strong>{posts.length}</strong> posts</span>
              <button type="button" className="profile-stat-btn" onClick={() => openList('followers')}>
                <strong>{profile.followersCount || 0}</strong> followers
              </button>
              <button type="button" className="profile-stat-btn" onClick={() => openList('following')}>
                <strong>{profile.followingCount || 0}</strong> following
              </button>
            </div>
            <div className="profile-bio">
              <strong>{profile.fullName}</strong>
              {profile.bio}
            </div>
          </div>
        </div>

        {listType && (
          <div className="follow-list-modal">
            <div className="follow-list-header">
              <strong>{listType === 'followers' ? 'Followers' : 'Following'}</strong>
              <button type="button" onClick={() => setListType(null)}>×</button>
            </div>
            {listUsers.length === 0 ? (
              <div className="empty-state">No users</div>
            ) : (
              listUsers.map((u) => (
                <Link
                  key={u._id || u.id}
                  to={`/profile/${u.username}`}
                  className="follow-list-item"
                  onClick={() => setListType(null)}
                >
                  <Avatar src={u.avatar} username={u.username} size={32} />
                  <div>
                    <div className="suggestion-username">{u.username}</div>
                    <div className="suggestion-name">{u.fullName}</div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        <div className="profile-grid">
          {posts.map((post) => (
            <button
              key={post._id}
              type="button"
              className="profile-grid-item"
              onClick={() => openPost(post._id)}
            >
              <img src={post.image} alt="" />
            </button>
          ))}
        </div>
      </div>
    </Layout>
  );
}
