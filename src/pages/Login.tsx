import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/api/auth/login', { email, password });
      const token = response.data?.token || response.data?.accessToken;
      if (token) login(token);
      navigate(from, { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Invalid email or password.');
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
        <h2 style={styles.title}>Login</h2>
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.btnRow}>
            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? 'Logging in...' : 'Submit'}
            </button>
            <button type="button" onClick={() => navigate('/')} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </form>

        <p style={styles.footerText}>
          <Link to="/forgot-password">Forgot Password?</Link> | New user?{' '}
          <Link to="/register">Register here</Link>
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
  title: { textAlign: 'center', margin: '0 0 20px', color: '#212529' },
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

export default Login;