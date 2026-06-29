import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Avatar from '../components/Avatar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    username: user?.username || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm({ ...form, avatar: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.put('/users/profile', form);
      updateUser(res.data);
      navigate(`/profile/${res.data.username}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Помилка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="edit-profile">
        <h2>Редагувати профіль</h2>
        <form onSubmit={handleSubmit}>
          <div className="avatar-upload">
            <Avatar src={form.avatar} username={form.username} size={80} />
            <label className="file-label" style={{ padding: '12px 20px', border: 'none' }}>
              Змінити фото профілю
              <input type="file" accept="image/*" onChange={handleImage} />
            </label>
          </div>

          <div className="form-group">
            <label>Ім'я</label>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Ім'я користувача</label>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Біографія</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Збереження...' : 'Зберегти'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
