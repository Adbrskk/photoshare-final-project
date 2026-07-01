import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api/axios';

export default function CreatePost() {
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!image) {
      setError('Оберіть зображення');
      return;
    }

    setLoading(true);
    try {
      await api.post('/posts', { image, caption });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Помилка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout variant="centered">
      <div className="modal" style={{ margin: '0 auto' }}>
        <div className="modal-header">Створити публікацію</div>
        <div className="modal-body">
          {!image ? (
            <label className="file-label">
              Оберіть фото з комп'ютера
              <input type="file" accept="image/*" onChange={handleImage} />
            </label>
          ) : (
            <>
              <img src={image} alt="" className="modal-preview" />
              <textarea
                placeholder="Додайте підпис..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </>
          )}
          {error && <p className="auth-error">{error}</p>}
          {image && (
            <button type="button" className="auth-btn" onClick={handleSubmit} disabled={loading} style={{ marginTop: 16 }}>
              {loading ? 'Публікація...' : 'Поділитись'}
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
