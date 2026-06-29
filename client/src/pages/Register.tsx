import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(form);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page--register">
      <div className="auth-box">
        <div className="auth-card">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="auth-logo-img auth-logo-img--register" />
          <p className="auth-subtitle">
            Sign up to see photos and videos from your friends.
          </p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
            />
            <p className="auth-legal">
              People who use our service may have uploaded your contact information to Instagram.{' '}
              <a href="#">Learn More</a>
            </p>
            <p className="auth-legal">
              By signing up, you agree to our{' '}
              <a href="#">Terms</a>, <a href="#">Privacy Policy</a> and{' '}
              <a href="#">Cookies Policy</a>.
            </p>
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? 'Please wait...' : 'Sign up'}
            </button>
          </form>
        </div>
        <div className="auth-footer">
          Have an account? <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
