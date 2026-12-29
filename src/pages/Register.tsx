import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [districtOrCity, setDistrictOrCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phoneNumber.trim();
    const trimmedCity = districtOrCity.trim();

    if (!trimmedName) {
      setError('Full name is required.');
      return;
    }

    if (!trimmedPhone) {
      setError('Phone number is required.');
      return;
    }

    if (password.length < 8) {
      setError('Password must have at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: trimmedName,
        email: trimmedEmail,
        phoneNumber: trimmedPhone,
        password,
        ...(trimmedCity ? { districtOrCity: trimmedCity } : {}),
      });

      setSuccess('Account created successfully! Redirecting to sign in...');
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        const message =
          (typeof data === 'string' && data) ||
          data?.message ||
          data?.error ||
          'Registration failed. Please check your details and try again.';
        setError(message);
      } else {
        setError('Unable to create account. Please try again.');
      }
    } finally {
      setLoading(false);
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
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
          </svg>
        </div>
        <h1 style={styles.heading}>Create Account</h1>
        <p style={styles.subheading}>Join ServiceX to buy and offer services</p>
      </div>

      <div style={styles.card}>
        {error && <div style={styles.errorBox}>{error}</div>}
        {success && <div style={styles.successBox}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label htmlFor="register-name" style={styles.label}>
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              required
              autoComplete="name"
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label htmlFor="register-email" style={styles.label}>
              Email Address
            </label>
            <input
              id="register-email"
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
            <label htmlFor="register-phone" style={styles.label}>
              Phone Number
            </label>
            <input
              id="register-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="07X XXX XXXX"
              required
              autoComplete="tel"
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label htmlFor="register-city" style={styles.label}>
              District / City (Optional)
            </label>
            <input
              id="register-city"
              type="text"
              value={districtOrCity}
              onChange={(e) => setDistrictOrCity(e.target.value)}
              placeholder="e.g., Colombo"
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label htmlFor="register-password" style={styles.label}>
              Password
            </label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              minLength={8}
              autoComplete="new-password"
              style={styles.input}
            />
          </div>

          <div style={styles.group}>
            <label htmlFor="register-confirm-password" style={styles.label}>
              Confirm Password
            </label>
            <input
              id="register-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              required
              minLength={8}
              autoComplete="new-password"
              style={styles.input}
            />
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.signinNote}>
          Already have an account?{' '}
          <Link to="/login" style={styles.signinLink}>
            Sign in
          </Link>
        </p>
      </div>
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
    marginBottom: '16px',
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
    marginTop: '6px',
  },
  signinNote: {
    margin: '18px 0 0',
    textAlign: 'center',
    fontSize: '13px',
    color: '#64748B',
  },
  signinLink: {
    color: '#EA580C',
    fontWeight: 600,
    textDecoration: 'none',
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
};

export default Register;