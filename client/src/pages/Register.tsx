import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export default function Register() {
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const username = form.username.trim().toLowerCase();
    if (username.length < 3) {
      setUsernameError('');
      return;
    }

    const timer = window.setTimeout(async () => {
      setCheckingUsername(true);
      try {
        const res = await api.get('/auth/check-username', { params: { username } });
        setUsernameError(res.data.available ? '' : res.data.message || 'This username is already taken.');
      } catch {
        setUsernameError('');
      } finally {
        setCheckingUsername(false);
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [form.username]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setError('');

    if (name === 'email') {
      if (!value.trim()) {
        setEmailError('');
      } else if (!GMAIL_REGEX.test(value.trim())) {
        setEmailError('Use a Gmail address (example@gmail.com)');
      } else {
        setEmailError('');
      }
    }

    if (name === 'username') {
      setUsernameError('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const email = form.email.trim();
    const username = form.username.trim().toLowerCase();

    if (!GMAIL_REGEX.test(email)) {
      setEmailError('Use a Gmail address (example@gmail.com)');
      return;
    }

    if (usernameError || checkingUsername) {
      return;
    }

    setLoading(true);

    try {
      const check = await api.get('/auth/check-username', { params: { username } });
      if (!check.data.available) {
        setUsernameError(check.data.message || 'This username is already taken.');
        return;
      }

      await register({
        ...form,
        email: email.toLowerCase(),
        username,
        fullName: form.fullName.trim(),
      });
      navigate('/');
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        (err.request && !err.response ? 'Cannot reach server. Make sure the backend is running.' : 'Registration failed');
      if (message.toLowerCase().includes('username')) {
        setUsernameError(message);
      } else if (
        message.toLowerCase().includes('gmail') ||
        message.toLowerCase().includes('email') ||
        message.toLowerCase().includes('already registered')
      ) {
        setEmailError(message);
        if (message.toLowerCase().includes('already registered')) {
          setError('This email is already registered. Log in or use Forgot password.');
        }
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    !loading &&
    !checkingUsername &&
    !usernameError &&
    !emailError &&
    form.email.trim() &&
    form.fullName.trim() &&
    form.username.trim().length >= 3 &&
    form.password.length >= 6;

  return (
    <div className="auth-page auth-page--register">
      <div className="auth-box">
        <div className="auth-card">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="auth-logo-img auth-logo-img--register" />
          <p className="auth-subtitle">
            Sign up to see photos and videos from your friends.
          </p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <input
                type="email"
                name="email"
                placeholder="Gmail"
                value={form.email}
                onChange={handleChange}
                required
              />
              {emailError && <p className="auth-field-error">{emailError}</p>}
            </div>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
              required
            />
            <div className="auth-field">
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={30}
                autoComplete="username"
              />
              {usernameError && <p className="auth-field-error">{usernameError}</p>}
            </div>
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
            <button type="submit" className="auth-btn" disabled={!canSubmit}>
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
