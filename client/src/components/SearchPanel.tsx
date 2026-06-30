import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { loadRecentSearches, saveRecentSearch } from '../utils/recentSearch';
import type { User } from '../types';
import type { RecentUser } from '../utils/recentSearch';

interface SearchPanelProps {
  onClose: () => void;
}

export default function SearchPanel({ onClose }: SearchPanelProps) {
  const { user: currentUser } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [suggested, setSuggested] = useState<User[]>([]);
  const [recent, setRecent] = useState<RecentUser[]>([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    setRecent(loadRecentSearches());
    loadSuggested();
  }, []);

  const loadSuggested = async () => {
    try {
      const res = await api.get('/search/suggested');
      setSuggested(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSearch = async (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    try {
      const res = await api.get('/search', { params: { q: value } });
      setResults(res.data);
      setSearched(true);
    } catch (err) {
      console.log(err);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
  };

  const handleFollow = async (userId: string) => {
    try {
      const res = await api.post(`/follow/${userId}`);
      const following = res.data.following;

      setSuggested((prev) =>
        prev.map((u) =>
          (u._id || u.id) === userId ? { ...u, isFollowing: following } : u
        )
      );
      setResults((prev) =>
        prev.map((u) =>
          (u._id || u.id) === userId ? { ...u, isFollowing: following } : u
        )
      );

      if (following) loadSuggested();
    } catch (err) {
      console.log(err);
    }
  };

  const openProfile = (u: RecentUser | User) => {
    saveRecentSearch({
      _id: u._id || u.id,
      username: u.username,
      fullName: u.fullName,
      avatar: u.avatar,
    });
    setRecent(loadRecentSearches());
    onClose();
  };

  const renderUserRow = (u: User, showFollow = true) => {
    const userId = u._id || u.id || '';
    const isSelf = (currentUser?._id || currentUser?.id) === userId;

    return (
      <div key={userId || u.username} className="search-user-row">
        <Link
          to={`/profile/${u.username}`}
          className="search-user-main"
          onClick={() => openProfile(u)}
        >
          <Avatar src={u.avatar} username={u.username} size={44} />
          <div className="search-user-info">
            <div className="search-username">{u.username}</div>
            {!query.trim() && u.fullName && (
              <div className="search-fullname">{u.fullName}</div>
            )}
          </div>
        </Link>
        {showFollow && !isSelf && !u.isFollowing && (
          <button
            type="button"
            className="search-follow-btn"
            onClick={() => handleFollow(userId)}
          >
            Follow
          </button>
        )}
      </div>
    );
  };

  const showDefault = !query.trim();

  return (
    <aside className="search-panel side-panel" role="dialog" aria-label="Search">
      <div className="side-panel-header">Search</div>
      <div className="search-panel-body">
        <div className="search-input-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Search"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              type="button"
              className="search-clear-btn"
              aria-label="Clear search"
              onClick={clearSearch}
            >
              ×
            </button>
          )}
        </div>

        {showDefault && (
          <>
            {recent.length > 0 && (
              <section className="search-section">
                <h2 className="search-section-title">Recent</h2>
                {recent.map((u) => (
                  <Link
                    key={u.username}
                    to={`/profile/${u.username}`}
                    className="search-user-row search-user-row--recent"
                    onClick={() => openProfile(u)}
                  >
                    <Avatar src={u.avatar} username={u.username} size={44} />
                    <div className="search-username">{u.username}</div>
                  </Link>
                ))}
              </section>
            )}

            {suggested.length > 0 && (
              <section className="search-section">
                <h2 className="search-section-title">Suggested</h2>
                {suggested.map((u) => renderUserRow(u))}
              </section>
            )}
          </>
        )}

        {searched && results.length === 0 && (
          <div className="empty-state search-empty">No users found</div>
        )}

        {query.trim() && results.map((u) => renderUserRow(u))}
      </div>
    </aside>
  );
}
