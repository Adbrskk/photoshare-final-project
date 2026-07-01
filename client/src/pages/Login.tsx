import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          (err.request && !err.response ? 'Cannot reach server. Make sure the backend is running.' : 'Login failed')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page--login">
      <img src="/img/Background.png" alt="" className="auth-phone-img" />
      <div className="auth-box">
        <div className="auth-card">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="auth-logo-img auth-logo-img--login" />
          <form className="auth-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Username, or email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Please wait...' : 'Log in'}
            </button>
          </form>
          <div className="auth-divider"><span>OR</span></div>
          <Link to="/forgot-password" className="auth-forgot">
            Forgot password?
          </Link>
        </div>
        <div className="auth-footer">
          Don&apos;t have an account? <Link to="/register">Sign up</Link>
        </div>
      </div>
    </div>
  );
}
