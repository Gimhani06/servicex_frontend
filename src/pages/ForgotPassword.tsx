import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface MockUser {
  email: string;
  password: string;
  fullName?: string;
}

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSendCode = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedEmail = email.trim().toLowerCase();
    const code = String(Math.floor(100000 + Math.random() * 900000));

    setGeneratedCode(code);
    localStorage.setItem(
      'servicex_demo_reset',
      JSON.stringify({
        email: trimmedEmail,
        code,
        expiresAt: Date.now() + 15 * 60 * 1000,
      })
    );

    setSuccess('Demo reset code generated. Enter it below with your new password.');
    setStep('reset');
  };

  const handleReset = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const raw = localStorage.getItem('servicex_demo_reset');
    if (!raw) {
      setError('No reset code found. Please request a new code.');
      return;
    }

    const saved = JSON.parse(raw) as {
      email: string;
      code: string;
      expiresAt: number;
    };
    if (Date.now() > saved.expiresAt) {
      setError('Reset code has expired. Please request a new one.');
      return;
    }

    if (codeInput.trim() !== saved.code) {
      setError('Invalid reset code.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const usersRaw = localStorage.getItem('servicex_mock_users');
    const users: MockUser[] = usersRaw ? JSON.parse(usersRaw) : [];
    const idx = users.findIndex((u) => u.email.toLowerCase() === saved.email);

    if (idx >= 0) {
      users[idx].password = newPassword;
    } else {
      users.push({ email: saved.email, password: newPassword });
    }
    localStorage.setItem('servicex_mock_users', JSON.stringify(users));
    localStorage.removeItem('servicex_demo_reset');

    setSuccess('Demo password updated. Redirecting to sign in...');
    setTimeout(() => navigate('/login', { replace: true }), 1200);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Forgot Password</h1>
        <p style={styles.subheading}>Frontend-only demo reset (no backend)</p>

        {error && <div style={styles.errorBox}>{error}</div>}
        {success && <div style={styles.successBox}>{success}</div>}

        {step === 'reset' && generatedCode && (
          <div style={styles.codeBox}>
            Demo OTP Code: <strong>{generatedCode}</strong>
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleSendCode}>
            <div style={styles.group}>
              <label style={styles.label}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.submitBtn}>
              Generate Demo Code
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset}>
            <div style={styles.group}>
              <label style={styles.label}>6-Digit Code</label>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Enter code"
                required
                style={styles.input}
              />
            </div>
            <div style={styles.group}>
              <label style={styles.label}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
                style={styles.input}
              />
            </div>
            <div style={styles.group}>
              <label style={styles.label}>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.submitBtn}>
              Save New Password
            </button>
          </form>
        )}

        <p style={styles.footerText}>
          <Link to="/login" style={styles.link}>
            Back to Sign in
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 16px',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    padding: '28px',
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
  },
  heading: {
    margin: '0 0 6px',
    fontSize: '28px',
    fontWeight: 700,
    color: '#0F172A',
    textAlign: 'center',
  },
  subheading: {
    margin: '0 0 20px',
    fontSize: '13px',
    color: '#64748B',
    textAlign: 'center',
  },
  group: { marginBottom: '14px' },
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
    backgroundColor: '#FAF9F6',
    border: '1px solid #ECEAE4',
    borderRadius: '8px',
    boxSizing: 'border-box',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  codeBox: {
    backgroundColor: '#FFF7ED',
    color: '#C2410C',
    border: '1px solid #FED7AA',
    borderRadius: '8px',
    padding: '10px',
    fontSize: '13px',
    textAlign: 'center',
    marginBottom: '14px',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '8px',
    padding: '10px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  successBox: {
    backgroundColor: '#ECFDF5',
    color: '#047857',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '10px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  footerText: { margin: '16px 0 0', textAlign: 'center', fontSize: '13px' },
  link: { color: '#F26419', fontWeight: 600, textDecoration: 'none' },
};

export default ForgotPassword;