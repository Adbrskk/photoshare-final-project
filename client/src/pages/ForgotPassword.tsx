import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [unavailable, setUnavailable] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setUnavailable(true);
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-card">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="auth-logo-img auth-logo-img--register" />
          <p className="auth-subtitle" style={{ marginBottom: '16px' }}>
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {unavailable && (
              <p className="auth-error">Sorry, temporarily unavailable.</p>
            )}
            <button type="submit" className="auth-btn">
              Send login link
            </button>
          </form>
          <Link to="/login" className="auth-forgot">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
