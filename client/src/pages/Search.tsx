import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import type { User } from '../types';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [searched, setSearched] = useState(false);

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

  return (
    <Layout>
      <div className="search-page">
        <div className="search-input-wrap">
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            className="search-input"
            placeholder="Пошук"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            autoFocus
          />
        </div>

        {searched && results.length === 0 && (
          <div className="empty-state">Користувачів не знайдено</div>
        )}

        {results.map((u) => (
          <Link key={u._id || u.id} to={`/profile/${u.username}`} className="search-result">
            <Avatar src={u.avatar} username={u.username} size={44} />
            <div>
              <div className="suggestion-username">{u.username}</div>
              <div className="suggestion-name">{u.fullName}</div>
            </div>
          </Link>
        ))}
      </div>
    </Layout>
  );
}
