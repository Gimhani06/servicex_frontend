import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div style={styles.page}>
      <header style={styles.topBar}>
        <div style={styles.topBarInner}>
          <Link to="/" style={styles.brand}>
            <span style={styles.brandBadge}>✦</span>
            <span style={styles.brandText}>ServiceX</span>
          </Link>

          <nav style={styles.navLinks} aria-label="Primary">
            <Link to="/services" style={styles.navLink}>Services</Link>
            <Link to="/products" style={styles.navLink}>Products</Link>
            <Link to="/create-listing" style={styles.navLink}>How it works</Link>
            <Link to="/dashboard" style={styles.navLink}>Explore ▾</Link>
          </nav>

          <Link to="/login" style={styles.signInLink}>
            Sign in
          </Link>
        </div>
      </header>

      <main style={styles.main}>
        <section style={styles.card} aria-label="Page not found">
          <div style={styles.codeBadge}>404</div>
          <h1 style={styles.title}>Page Not Found</h1>
          <p style={styles.subtitle}>
            The page you are looking for does not exist or has been moved.
          </p>

          <div style={styles.buttonRow}>
            <Link to="/" style={styles.primaryBtn}>
              Back to Home
            </Link>
            <Link to="/dashboard" style={styles.secondaryBtn}>
              Go to Dashboard
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#FAF9F6',
    color: '#16302B',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  topBar: {
    backgroundColor: '#FAF9F5',
    borderBottom: '1px solid #EAE7DF',
    position: 'sticky',
    top: 0,
    zIndex: 20,
  },
  topBarInner: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '14px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    flexWrap: 'wrap',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    color: '#16302B',
    fontWeight: 700,
    fontSize: '18px',
  },
  brandBadge: {
    width: '32px',
    height: '32px',
    borderRadius: '999px',
    backgroundColor: '#16302B',
    color: '#FFFFFF',
    display: 'grid',
    placeItems: 'center',
    fontSize: '14px',
  },
  brandText: {
    letterSpacing: '-0.02em',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '28px',
    fontSize: '14px',
  },
  navLink: {
    textDecoration: 'none',
    color: '#475569',
    fontWeight: 500,
  },
  signInLink: {
    textDecoration: 'none',
    color: '#16302B',
    fontSize: '14px',
    fontWeight: 600,
  },
  main: {
    maxWidth: '540px',
    margin: '0 auto',
    padding: '72px 20px 80px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '18px',
    padding: '44px 36px',
    boxShadow: '0 8px 28px rgba(15, 23, 42, 0.04)',
    textAlign: 'center',
  },
  codeBadge: {
    display: 'inline-block',
    padding: '6px 18px',
    borderRadius: '999px',
    backgroundColor: '#FCE8D9',
    color: '#E65100',
    fontSize: '28px',
    fontWeight: 800,
    letterSpacing: '0.02em',
    marginBottom: '18px',
  },
  title: {
    margin: 0,
    fontSize: '30px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: '#0F172A',
  },
  subtitle: {
    margin: '10px 0 28px',
    fontSize: '14px',
    color: '#64748B',
    lineHeight: 1.5,
  },
  buttonRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '44px',
    padding: '0 22px',
    borderRadius: '10px',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: 700,
    textDecoration: 'none',
    boxShadow: '0 6px 16px rgba(242, 100, 25, 0.24)',
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '44px',
    padding: '0 22px',
    borderRadius: '10px',
    border: '1px solid #D6D9E0',
    backgroundColor: '#FFFFFF',
    color: '#16302B',
    fontSize: '14px',
    fontWeight: 600,
    textDecoration: 'none',
  },
};

export default NotFound;