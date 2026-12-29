import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const from =
    (location.state as { from?: { pathname?: string } })?.from?.pathname ||
    '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot Password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({
        email: email.trim(),
        password,
      });
      navigate(from, { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Invalid email or password.'
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to sign in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const openForgotModal = () => {
    setForgotEmail(email.trim());
    setForgotError('');
    setForgotSuccess('');
    setShowForgotModal(true);
  };

  const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const targetEmail = forgotEmail.trim();
    if (!targetEmail) {
      setForgotError('Please enter your email address.');
      return;
    }

    setForgotLoading(true);
    setForgotError('');
    setForgotSuccess('');

    try {
      const res = await api.post('/api/auth/forgot-password', {
        email: targetEmail,
      });
      setForgotSuccess(
        res.data?.message || `Password reset link sent to ${targetEmail}.`
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401 || err.response?.status === 404) {
          setForgotError(
            'Password reset endpoint is not publicly enabled on the backend yet.'
          );
        } else {
          setForgotError(
            err.response?.data?.message || 'Unable to send reset request.'
          );
        }
      } else {
        setForgotError('Unable to send reset request.');
      }
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.headerBlock}>
        <div style={styles.iconBadge}>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#EA580C"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
        </div>
        <h1 style={styles.heading}>Welcome Back</h1>
        <p style={styles.subheading}>Sign in to your account to continue</p>
      </div>

      <div style={styles.card}>
        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label htmlFor="login-email" style={styles.label}>
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label htmlFor="login-password" style={styles.label}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              style={styles.input}
            />
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.dividerRow}>
          <span style={styles.line} />
          <span style={styles.dividerText}>Quick Access</span>
          <span style={styles.line} />
        </div>

        <div style={styles.demoBox}>
          <div style={styles.demoTitle}>Demo Notes:</div>
          <div>Use your registered ServiceX member or seller account.</div>
          <div>Need a reset? Click &ldquo;Forgot password?&rdquo; below.</div>
        </div>

        <p style={styles.footerNote}>Or create a new account by registering</p>
        <p style={styles.signupNote}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={styles.signupLink}>
            Sign up
          </Link>
          <span style={styles.footerSep}>|</span>
          <button
            type="button"
            onClick={openForgotModal}
            style={styles.forgotFooterBtn}
          >
            Forgot password?
          </button>
        </p>
      </div>

      {showForgotModal && (
        <div style={styles.backdrop}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>Forgot Password</h3>
            <p style={styles.modalDesc}>
              Enter your email address and we&apos;ll send password reset
              instructions.
            </p>

            {forgotError && <div style={styles.errorBox}>{forgotError}</div>}
            {forgotSuccess && (
              <div style={styles.successBox}>{forgotSuccess}</div>
            )}

            <form onSubmit={handleForgotSubmit}>
              <div style={styles.group}>
                <label htmlFor="forgot-email" style={styles.label}>
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.modalActions}>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  style={styles.modalSubmitBtn}
                >
                  {forgotLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  style={styles.modalCloseBtn}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '82vh',
    backgroundColor: '#FAF9F6',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '44px 16px 64px',
  },
  headerBlock: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  iconBadge: {
    width: '52px',
    height: '52px',
    margin: '0 auto 14px',
    borderRadius: '999px',
    backgroundColor: '#FFEDD5',
    color: '#EA580C',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 700,
    fontSize: '18px',
  },
  heading: {
    margin: '0 0 6px',
    fontSize: '34px',
    fontWeight: 700,
    color: '#0F172A',
    letterSpacing: '-0.02em',
  },
  subheading: {
    margin: 0,
    fontSize: '15px',
    color: '#64748B',
  },
  card: {
    width: '100%',
    maxWidth: '430px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    padding: '28px',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
  },
  group: {
    marginBottom: '18px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#1E293B',
  },
  input: {
    width: '100%',
    padding: '11px 14px',
    fontSize: '14px',
    color: '#0F172A',
    backgroundColor: '#EBF2FC',
    border: '1px solid #CBD5E1',
    borderRadius: '8px',
    boxSizing: 'border-box',
    outline: 'none',
  },
  submitBtn: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#F97316',
    color: '#FFFFFF',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '4px',
  },
  dividerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '22px 0 16px',
  },
  line: {
    flex: 1,
    height: '1px',
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: '12px',
    color: '#64748B',
  },
  demoBox: {
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '12px 14px',
    fontSize: '12px',
    lineHeight: 1.6,
    color: '#475569',
    textAlign: 'center',
  },
  demoTitle: {
    fontWeight: 600,
    color: '#1E293B',
    marginBottom: '2px',
  },
  footerNote: {
    margin: '18px 0 6px',
    textAlign: 'center',
    fontSize: '13px',
    color: '#64748B',
  },
  signupNote: {
    margin: 0,
    textAlign: 'center',
    fontSize: '13px',
    color: '#64748B',
  },
  signupLink: {
    color: '#EA580C',
    fontWeight: 600,
    textDecoration: 'none',
  },
  footerSep: {
    margin: '0 8px',
    color: '#94A3B8',
  },
  forgotFooterBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    fontSize: '13px',
    fontWeight: 600,
    color: '#EA580C',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '13px',
    marginBottom: '16px',
  },
  successBox: {
    backgroundColor: '#ECFDF5',
    color: '#047857',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '10px 12px',
    fontSize: '13px',
    marginBottom: '16px',
  },
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    zIndex: 1000,
  },
  modalCard: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 16px 36px rgba(15, 23, 42, 0.14)',
  },
  modalTitle: {
    margin: '0 0 6px',
    fontSize: '20px',
    color: '#0F172A',
  },
  modalDesc: {
    margin: '0 0 16px',
    fontSize: '13px',
    color: '#64748B',
  },
  modalActions: {
    display: 'flex',
    gap: '10px',
  },
  modalSubmitBtn: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#F97316',
    color: '#FFFFFF',
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalCloseBtn: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    color: '#334155',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default Login;