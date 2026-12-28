import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await api.post('/api/auth/forgot-password', { email });
      setMessage('Password reset instructions have been sent to your email.');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Unable to process request. Please check your email.');
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Forgot Password</h2>
        <p style={styles.subtitle}>
          Enter your registered email address to receive a password reset link.
        </p>

        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter registered email"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.btnRow}>
            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? 'Sending...' : 'Submit'}
            </button>
            <button type="button" onClick={() => navigate('/login')} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </form>

        <p style={styles.footerText}>
          Remembered your password? <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', justifyContent: 'center', padding: '48px 16px' },
  card: {
    width: '100%',
    maxWidth: '460px',
    border: '1px solid #DEE2E6',
    borderRadius: '6px',
    padding: '28px',
    backgroundColor: '#FFFFFF',
  },
  title: { textAlign: 'center', margin: '0 0 8px', color: '#212529' },
  subtitle: { textAlign: 'center', fontSize: '13px', color: '#6C757D', marginBottom: '18px' },
  success: {
    backgroundColor: '#D1E7DD',
    color: '#0F5132',
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  error: {
    backgroundColor: '#F8D7DA',
    color: '#842029',
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  group: { marginBottom: '14px' },
  label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 600 },
  input: {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '4px',
    border: '1px solid #CED4DA',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  btnRow: { display: 'flex', gap: '10px', marginTop: '18px' },
  submitBtn: {
    backgroundColor: '#198754',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '9px 18px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  cancelBtn: {
    backgroundColor: '#DC3545',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '9px 18px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  footerText: { marginTop: '18px', fontSize: '13px', textAlign: 'center' },
};

export default ForgotPassword;