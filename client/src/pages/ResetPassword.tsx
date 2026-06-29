import { Link } from 'react-router-dom';

export default function ResetPassword() {
  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-card">
          <img src="/img/ichgra-2.png" alt="ICHGRAM" className="auth-logo-img auth-logo-img--register" />
          <p className="auth-error" style={{ margin: '16px 0' }}>
            Sorry, temporarily unavailable.
          </p>
          <Link to="/login" className="auth-forgot">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
