import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.code}>404</h1>
        <h2 style={styles.title}>Page Not Found</h2>
        <p style={styles.text}>
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={styles.btnRow}>
          <Link to="/" style={styles.homeBtn}>Back to Home</Link>
          <Link to="/dashboard" style={styles.dashBtn}>Go to Dashboard</Link>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', justifyContent: 'center', padding: '70px 16px' },
  card: {
    width: '100%',
    maxWidth: '460px',
    border: '1px solid #DEE2E6',
    borderRadius: '6px',
    padding: '36px 28px',
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
  },
  code: { fontSize: '56px', margin: '0 0 8px', color: '#DC3545' },
  title: { margin: '0 0 10px', color: '#212529' },
  text: { fontSize: '14px', color: '#6C757D', marginBottom: '24px' },
  btnRow: { display: 'flex', justifyContent: 'center', gap: '12px' },
  homeBtn: {
    backgroundColor: '#0D6EFD',
    color: '#FFFFFF',
    padding: '9px 16px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 600,
  },
  dashBtn: {
    backgroundColor: '#198754',
    color: '#FFFFFF',
    padding: '9px 16px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 600,
  },
};

export default NotFound;