import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { MemberProfile } from '../types/member';
import { isValidSriLankanPhone } from '../utils/validators';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

type Tab = 'about' | 'edit';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<MemberProfile>({
    fullName: '',
    email: '',
    phoneNumber: '',
    district: '',
  });
  const [activeTab, setActiveTab] = useState<Tab>('about');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [photo, setPhoto] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/api/users/me');
        if (res.data) {
          setProfile({
            fullName: res.data.fullName || '',
            email: res.data.email || '',
            phoneNumber: res.data.phoneNumber || '',
            district: res.data.district || '',
          });
          const emailKey = res.data.email || 'default';
          const savedPhoto = localStorage.getItem(`profilePhoto_${emailKey}`);
          if (savedPhoto) setPhoto(savedPhoto);
        }
      } catch {
        setToast({ message: 'Unable to load profile from backend yet.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setToast({ message: 'Please select a valid image file (JPG, PNG, etc.).', type: 'error' });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setToast({ message: 'Image must be smaller than 2 MB.', type: 'error' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPhoto(base64);
      const emailKey = profile.email || 'default';
      localStorage.setItem(`profilePhoto_${emailKey}`, base64);
      setToast({ message: 'Profile picture updated!', type: 'success' });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (profile.phoneNumber && !isValidSriLankanPhone(profile.phoneNumber)) {
      setToast({
        message: 'Enter a valid 10-digit Sri Lankan phone number (e.g., 0771234567).',
        type: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      await api.put('/api/users/me', {
        fullName: profile.fullName,
        phoneNumber: profile.phoneNumber,
        district: profile.district,
      });
      setToast({ message: 'Profile updated successfully.', type: 'success' });
      setActiveTab('about');
    } catch {
      setToast({
        message: 'Failed to save profile. Check backend /api/users/me endpoint.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name.trim()) return 'SX';
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  };

  if (loading) {
    return <LoadingSpinner text="Loading profile..." />;
  }

  return (
    <div style={styles.page}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={styles.shell}>
        {/* Left Sidebar */}
        <aside style={styles.sidebar}>
          <div>
            <div
              style={{ ...styles.avatarBox, position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload profile picture"
            >
              {photo ? (
                <img src={photo} alt="Profile" style={styles.avatarImg} />
              ) : (
                <span style={styles.avatarInitials}>{getInitials(profile.fullName)}</span>
              )}
              <div style={styles.photoOverlay}>Change Photo</div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ display: 'none' }}
            />
          </div>

          <div style={styles.sideSection}>
            <div style={styles.sectionHeader}>
              <span>ACCOUNT</span>
              <span style={styles.sectionLine} />
            </div>

            <div style={styles.workItem}>
              <div style={styles.workTitleRow}>
                <span style={styles.workTitle}>ServiceX Member</span>
                <span style={styles.badge}>Primary</span>
              </div>
              <p style={styles.workSub}>{profile.district || 'Location not set'}</p>
            </div>

            <div style={styles.workItem}>
              <div style={styles.workTitleRow}>
                <span style={styles.workTitle}>Marketplace</span>
                <span style={styles.badge}>Verified</span>
              </div>
              <p style={styles.workSub}>Buyer & Seller Access</p>
            </div>
          </div>

          <div style={styles.sideSection}>
            <div style={styles.sectionHeader}>
              <span>QUICK LINKS</span>
              <span style={styles.sectionLine} />
            </div>
            <ul style={styles.skillList}>
              <li style={styles.skillItem} onClick={() => navigate('/dashboard')}>
                My Listings
              </li>
              <li style={styles.skillItem} onClick={() => navigate('/create-listing')}>
                Create Listing
              </li>
              <li style={styles.skillItem} onClick={() => navigate('/messages')}>
                Messages
              </li>
              <li style={styles.skillItem} onClick={() => navigate('/')}>
                Browse Marketplace
              </li>
            </ul>
          </div>
        </aside>

        {/* Right Main Content */}
        <section style={styles.main}>
          {/* Header Row */}
          <div style={styles.headerRow}>
            <div>
              <div style={styles.nameRow}>
                <h1 style={styles.name}>{profile.fullName || 'ServiceX Member'}</h1>
                <span style={styles.location}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 4 }}>
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                  </svg>
                  {profile.district || 'Not specified'}
                </span>
              </div>
              <p style={styles.roleSubtitle}>ServiceX Marketplace Member</p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              style={styles.bookmarkBtn}
            >
              Dashboard
            </button>
          </div>

          {/* Action Buttons Row */}
          <div style={styles.actionRow}>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              style={styles.actionGhostBtn}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
              </svg>
              Messages
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              style={styles.actionPrimaryBtn}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Edit Profile
            </button>

            <button
              type="button"
              onClick={() => navigate('/create-listing')}
              style={styles.actionMutedBtn}
            >
              Add Listing
            </button>
          </div>

          {/* Tabs */}
          <div style={styles.tabBar}>
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              style={{
                ...styles.tabBtn,
                ...(activeTab === 'about' ? styles.tabActive : {}),
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
              About
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              style={{
                ...styles.tabBtn,
                ...(activeTab === 'edit' ? styles.tabActive : {}),
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              Edit Profile
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'about' ? (
            <div style={styles.tabBody}>
              <div style={styles.infoBlock}>
                <h4 style={styles.infoHeading}>CONTACT INFORMATION</h4>

                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Phone:</span>
                  <span style={styles.infoLink}>{profile.phoneNumber || 'Not provided'}</span>
                </div>

                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>District / City:</span>
                  <span style={styles.infoValue}>{profile.district || 'Not provided'}</span>
                </div>

                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>E-mail:</span>
                  <span style={styles.infoLink}>{profile.email || 'Not provided'}</span>
                </div>
              </div>

              <div style={styles.infoBlock}>
                <h4 style={styles.infoHeading}>BASIC INFORMATION</h4>

                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Full Name:</span>
                  <span style={styles.infoValue}>{profile.fullName || 'Not provided'}</span>
                </div>

                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Account Role:</span>
                  <span style={styles.infoValue}>Member</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.group}>
                <label style={styles.label}>Full Name</label>
                <input
                  name="fullName"
                  value={profile.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.group}>
                <label style={styles.label}>Email (Read-only)</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  disabled
                  style={{ ...styles.input, backgroundColor: '#F1F5F9', color: '#64748B' }}
                />
              </div>

              <div style={styles.group}>
                <label style={styles.label}>Phone Number</label>
                <input
                  name="phoneNumber"
                  value={profile.phoneNumber}
                  onChange={handleChange}
                  placeholder="0771234567"
                  style={styles.input}
                />
              </div>

              <div style={styles.group}>
                <label style={styles.label}>District / City</label>
                <input
                  name="district"
                  value={profile.district}
                  onChange={handleChange}
                  placeholder="e.g., Colombo"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.btnRow}>
                <button type="submit" disabled={saving} style={styles.saveBtn}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('about')}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    backgroundColor: '#F8FAFC',
    minHeight: 'calc(100vh - 120px)',
    padding: '40px 20px',
  },
  shell: {
    maxWidth: '980px',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    padding: '36px',
    display: 'grid',
    gridTemplateColumns: '230px 1fr',
    gap: '48px',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
  },
  avatarBox: {
    width: '100%',
    aspectRatio: '1 / 1',
    background: 'linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 6px 18px rgba(37, 99, 235, 0.18)',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    color: '#FFFFFF',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    padding: '6px 0',
  },
  avatarInitials: {
    fontSize: '56px',
    fontWeight: 700,
    color: '#FFFFFF',
    letterSpacing: '2px',
  },
  sideSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '11px',
    fontWeight: 700,
    color: '#94A3B8',
    letterSpacing: '0.8px',
  },
  sectionLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#E2E8F0',
  },
  workItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  workTitleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  workTitle: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#334155',
  },
  badge: {
    backgroundColor: '#E0F2FE',
    color: '#0284C7',
    fontSize: '11px',
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: '4px',
  },
  workSub: {
    margin: 0,
    fontSize: '12px',
    color: '#94A3B8',
  },
  skillList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  skillItem: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
  },
  nameRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
  },
  name: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 700,
    color: '#334155',
  },
  location: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '13px',
    color: '#94A3B8',
    fontWeight: 500,
  },
  roleSubtitle: {
    margin: '6px 0 0',
    fontSize: '14px',
    fontWeight: 600,
    color: '#0EA5E9',
  },
  bookmarkBtn: {
    background: 'transparent',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748B',
    cursor: 'pointer',
  },
  actionRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
    marginTop: '24px',
  },
  actionGhostBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'transparent',
    border: 'none',
    padding: '8px 4px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
  },
  actionPrimaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#E0F2FE',
    color: '#0284C7',
    border: 'none',
    borderRadius: '4px',
    padding: '9px 16px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  actionMutedBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    padding: '8px 6px',
    fontSize: '14px',
    fontWeight: 500,
    color: '#94A3B8',
    cursor: 'pointer',
  },
  tabBar: {
    display: 'flex',
    gap: '24px',
    marginTop: '30px',
    borderBottom: '1px solid #E2E8F0',
  },
  tabBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '7px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    padding: '0 2px 12px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#94A3B8',
    cursor: 'pointer',
    marginBottom: '-1px',
  },
  tabActive: {
    color: '#334155',
    borderBottomColor: '#0EA5E9',
  },
  tabBody: {
    paddingTop: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
  },
  infoBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  infoHeading: {
    margin: 0,
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.8px',
    color: '#94A3B8',
  },
  infoRow: {
    display: 'grid',
    gridTemplateColumns: '130px 1fr',
    alignItems: 'center',
    fontSize: '14px',
  },
  infoLabel: {
    fontWeight: 600,
    color: '#475569',
  },
  infoValue: {
    fontWeight: 500,
    color: '#334155',
  },
  infoLink: {
    fontWeight: 500,
    color: '#0EA5E9',
  },
  form: {
    paddingTop: '24px',
    maxWidth: '420px',
  },
  group: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#475569',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    fontSize: '14px',
    boxSizing: 'border-box',
    color: '#1E293B',
  },
  btnRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px',
  },
  saveBtn: {
    backgroundColor: '#0EA5E9',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '9px 18px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  cancelBtn: {
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: '1px solid #CBD5E1',
    borderRadius: '6px',
    padding: '9px 18px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default Profile;