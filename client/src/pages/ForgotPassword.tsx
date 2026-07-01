import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function ForgotPassword() {
  const [step, setStep] = useState<1 | 2>(1);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();

  const handleContinue = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!login.trim()) {
      setError('Enter your email or username');
      return;
    }
    setStep(2);
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/quick-reset', {
        login: login.trim(),
        password,
      });
      await authLogin(login.trim(), password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not reset password');
      if (err.response?.status === 404) {
        setStep(1);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page--forgot">
      <div className="auth-box auth-box--forgot">
        <img src="/img/ichgra-2.png" alt="ICHGRAM" className="auth-logo-img auth-logo-img--forgot" />

        <div className="auth-card auth-card--forgot">
          <img
            src="/img/illo-confirm-refresh-light.png"
            alt=""
            className="auth-lock-icon"
          />
          <h1 className="auth-trouble-title">Trouble logging in?</h1>
          <p className="auth-trouble-text">
            {step === 1
              ? 'Enter your email or username to reset your password.'
              : 'Enter a new password for your account.'}
          </p>

          {step === 1 ? (
            <form className="auth-form" onSubmit={handleContinue}>
              <input
                type="text"
                placeholder="Email or Username"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
              />
              {error && <p className="auth-error">{error}</p>}
              <button type="submit" className="auth-btn">
                Reset your password
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleReset}>
              <input type="text" value={login} disabled className="auth-input-disabled" />
              <input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
              {error && <p className="auth-error">{error}</p>}
              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? 'Please wait...' : 'Log in'}
              </button>
              <button
                type="button"
                className="auth-back-step"
                onClick={() => {
                  setStep(1);
                  setError('');
                }}
              >
                Back
              </button>
            </form>
          )}

          {step === 1 && (
            <>
              <div className="auth-divider"><span>OR</span></div>
              <Link to="/register" className="auth-create-account">
                Create new account
              </Link>
            </>
          )}
        </div>

        <div className="auth-footer">
          <Link to="/login">Back to login</Link>
        </div>
      </div>
    </div>
  );
}
