import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { usePostModal } from '../context/PostModalContext';
import { useCreatePost } from '../context/CreatePostContext';
import type { User, Post } from '../types';

type ListType = 'followers' | 'following' | null;

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const { openPost } = usePostModal();
  const { close: closeCreate } = useCreatePost();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [listType, setListType] = useState<ListType>(null);
  const [listUsers, setListUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [bioExpanded, setBioExpanded] = useState(false);

  useEffect(() => {
    loadProfile();
    setBioExpanded(false);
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
  const bio = profile?.bio?.trim() || '';
  const bioNeedsMore = bio.split('\n').length > 2 || bio.length > 90;

  const formatWebsiteUrl = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const displayWebsite = (url: string) => url.trim().replace(/^https?:\/\//i, '');

  if (loading) {
    return (
      <Layout variant="centered">
        <div className="loading">Loading...</div>
      </Layout>
    );
  }
  if (!profile) {
    return (
      <Layout variant="centered">
        <div className="empty-state">User not found</div>
      </Layout>
    );
  }

  return (
    <Layout variant="centered">
      <div className="profile-page">
        <div className="profile-header">
          <Avatar src={profile.avatar} username={profile.username} size={150} />
          <div className="profile-info">
            <div className="profile-top-row">
              <h2 className="profile-username">{profile.username}</h2>
              <div className="profile-actions">
                {isOwnProfile ? (
                  <button type="button" className="profile-btn" onClick={() => navigate('/edit-profile')}>
                    Edit profile
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`profile-btn profile-btn--follow ${profile.isFollowing ? '' : 'primary'}`}
                      onClick={handleFollow}
                    >
                      {profile.isFollowing ? 'Unfollow' : 'Follow'}
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn--message"
                      onClick={() => navigate(`/messages?user=${profile._id || profile.id}`)}
                    >
                      Message
                    </button>
                  </>
                )}
              </div>
            </div>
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
              {profile.fullName && profile.fullName !== profile.username && (
                <div className="profile-bio-name">{profile.fullName}</div>
              )}
              {bio && (
                <>
                  <p
                    className={`profile-bio-text ${
                      bioNeedsMore && !bioExpanded ? 'profile-bio-text--clamped' : ''
                    }`}
                  >
                    {bio}
                  </p>
                  {bioNeedsMore && !bioExpanded && (
                    <button
                      type="button"
                      className="profile-bio-more"
                      onClick={() => setBioExpanded(true)}
                    >
                      more
                    </button>
                  )}
                </>
              )}
              {profile.website && (
                <a
                  href={formatWebsiteUrl(profile.website)}
                  className="profile-website"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="profile-website-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </span>
                  {displayWebsite(profile.website)}
                </a>
              )}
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
              onClick={() => {
                closeCreate();
                openPost(post._id);
              }}
            >
              <img src={post.image} alt="" />
            </button>
          ))}
        </div>
      </div>
    </Layout>
  );
}
