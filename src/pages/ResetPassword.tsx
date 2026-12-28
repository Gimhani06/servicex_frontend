import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { isStrongPassword } from '../utils/validators';

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!isStrongPassword(newPassword)) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', { token, newPassword });
      setMessage('Password reset successfully. You can now log in.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Invalid or expired reset token.');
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
        <h2 style={styles.title}>Reset Password</h2>

        {!token && (
          <div style={styles.warning}>
            No reset token found in the URL. Please open this page from your email reset link.
          </div>
        )}
        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>New Password:</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Confirm Password:</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.btnRow}>
            <button type="submit" disabled={loading || !token} style={styles.submitBtn}>
              {loading ? 'Updating...' : 'Submit'}
            </button>
            <button type="button" onClick={() => navigate('/login')} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </form>

        <p style={styles.footerText}>
          <Link to="/login">Back to Login</Link>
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
  title: { textAlign: 'center', margin: '0 0 18px', color: '#212529' },
  warning: {
    backgroundColor: '#FFF3CD',
    color: '#664D03',
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '13px',
    marginBottom: '14px',
  },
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

export default ResetPassword;