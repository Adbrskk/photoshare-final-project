import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const BIO_MAX = 150;

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: user?.username || '',
    website: user?.website || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bioPreviewExpanded, setBioPreviewExpanded] = useState(false);

  const bioText = form.bio.trim();
  const bioNeedsMore = bioText.split('\n').length > 2 || bioText.length > 90;

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, avatar: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.put('/users/profile', {
        username: form.username.trim().toLowerCase(),
        website: form.website.trim(),
        bio: form.bio.slice(0, BIO_MAX),
        avatar: form.avatar,
        fullName: user?.fullName,
      });
      updateUser(res.data);
      navigate(`/profile/${res.data.username}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout variant="centered">
      <div className="edit-profile-page">
        <h1 className="edit-profile-title">Edit profile</h1>

        <div className="edit-profile-card">
          <Avatar src={form.avatar} username={form.username} size={56} />
          <div className="edit-profile-card-info">
            <div className="edit-profile-card-username">{form.username || 'username'}</div>
            {bioText && (
              <>
                <p
                  className={`edit-profile-card-bio ${
                    bioNeedsMore && !bioPreviewExpanded ? 'edit-profile-card-bio--clamped' : ''
                  }`}
                >
                  {bioText}
                </p>
                {bioNeedsMore && !bioPreviewExpanded && (
                  <button
                    type="button"
                    className="edit-profile-card-bio-more"
                    onClick={() => setBioPreviewExpanded(true)}
                  >
                    more
                  </button>
                )}
              </>
            )}
          </div>
          <label className="edit-profile-new-photo">
            New photo
            <input type="file" accept="image/*" onChange={handleImage} hidden />
          </label>
        </div>

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          <div className="edit-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              autoComplete="username"
            />
          </div>

          <div className="edit-field">
            <label htmlFor="website">Website</label>
            <div className="edit-website-wrap">
              <span className="edit-website-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </span>
              <input
                id="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="bit.ly/your-link"
              />
            </div>
          </div>

          <div className="edit-field">
            <label htmlFor="about">About</label>
            <div className="edit-about-wrap">
              <textarea
                id="about"
                value={form.bio}
                maxLength={BIO_MAX}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={5}
              />
              <span className="edit-about-count">
                {form.bio.length} / {BIO_MAX}
              </span>
            </div>
          </div>

          {error && <p className="edit-profile-error">{error}</p>}

          <button type="submit" className="edit-save-btn" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
