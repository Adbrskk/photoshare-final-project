import Layout from '../components/Layout';

export default function NotFound() {
  return (
    <Layout variant="centered">
      <div className="not-found-page">
        <div className="not-found-main">
          <img src="/img/login-image.png" alt="" className="not-found-phones" />
          <div className="not-found-content">
            <h1>Oops! Page Not Found (404 Error)</h1>
            <p>
              We&apos;re sorry, but the page you&apos;re looking for doesn&apos;t seem to exist. If
              you typed the URL manually, please double-check the spelling. If you clicked on a
              link, it may be outdated or broken.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
