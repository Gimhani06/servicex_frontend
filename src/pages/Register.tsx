import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    district: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/register', {
        fullName: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        district: formData.district,
        password: formData.password,
      });
      navigate('/login');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Registration failed.');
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
        <h2 style={styles.title}>Register Account</h2>
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>Full Name:</label>
            <input name="fullName" value={formData.fullName} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Email:</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Phone Number:</label>
            <input name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>District / City:</label>
            <input name="district" value={formData.district} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Password:</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Confirm Password:</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.btnRow}>
            <button type="submit" disabled={loading} style={styles.submitBtn}>
              {loading ? 'Registering...' : 'Submit'}
            </button>
            <button type="button" onClick={() => navigate('/login')} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </form>

        <p style={styles.footerText}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', justifyContent: 'center', padding: '40px 16px' },
  card: {
    width: '100%',
    maxWidth: '480px',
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
  group: { marginBottom: '12px' },
  label: { display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 600 },
  input: {
    width: '100%',
    padding: '8px 12px',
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
  footerText: { marginTop: '16px', fontSize: '13px', textAlign: 'center' },
};

export default Register;