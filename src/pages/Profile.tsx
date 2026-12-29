import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { MemberProfile } from '../types/member';
import { isValidSriLankanPhone } from '../utils/validators';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

type Tab = 'about' | 'edit';

const PROFILE_STORAGE_PREFIX = 'profileData_';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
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
          const emailKey = res.data.email || 'default';
          const savedPhoto = localStorage.getItem(`profilePhoto_${emailKey}`);
          if (savedPhoto) setPhoto(savedPhoto);

          const savedProfileRaw = localStorage.getItem(`${PROFILE_STORAGE_PREFIX}${emailKey}`);
          let savedProfile: Partial<MemberProfile> | null = null;
          if (savedProfileRaw) {
            try {
              savedProfile = JSON.parse(savedProfileRaw) as Partial<MemberProfile>;
            } catch {
              savedProfile = null;
            }
          }

          setProfile({
            fullName: res.data.fullName || savedProfile?.fullName || '',
            email: res.data.email || savedProfile?.email || '',
            phoneNumber: res.data.phoneNumber || savedProfile?.phoneNumber || '',
            district: res.data.district || savedProfile?.district || '',
          });
        }
      } catch {
        const fallbackRaw = localStorage.getItem(`${PROFILE_STORAGE_PREFIX}default`);
        if (fallbackRaw) {
          try {
            const parsed = JSON.parse(fallbackRaw) as MemberProfile;
            setProfile(parsed);
            const savedPhoto = localStorage.getItem(`profilePhoto_${parsed.email || 'default'}`);
            if (savedPhoto) setPhoto(savedPhoto);
          } catch {
            // ignore malformed local backup
          }
        }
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
    const trimmedName = profile.fullName.trim();
    const trimmedPhone = profile.phoneNumber.trim();
    const trimmedDistrict = profile.district.trim();

    if (trimmedPhone && !isValidSriLankanPhone(trimmedPhone)) {
      setToast({
        message: 'Enter a valid 10-digit Sri Lankan phone number (e.g., 0771234567).',
        type: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        fullName: trimmedName,
        email: profile.email,
        phoneNumber: trimmedPhone,
        district: trimmedDistrict,
      };

      const res = await api.put('/api/users/me', payload);
      const updatedProfile: MemberProfile = {
        fullName: res.data?.fullName ?? trimmedName,
        email: res.data?.email ?? profile.email,
        phoneNumber: res.data?.phoneNumber ?? trimmedPhone,
        district: res.data?.district ?? trimmedDistrict,
      };

      setProfile(updatedProfile);
      const emailKey = updatedProfile.email || 'default';
      localStorage.setItem(`${PROFILE_STORAGE_PREFIX}${emailKey}`, JSON.stringify(updatedProfile));
      setToast({ message: 'Profile updated successfully.', type: 'success' });
      setActiveTab('about');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } | string } };
      const backendMsg =
        typeof axiosErr?.response?.data === 'string'
          ? axiosErr.response.data
          : axiosErr?.response?.data?.message;

      const fallbackProfile: MemberProfile = {
        fullName: trimmedName,
        email: profile.email,
        phoneNumber: trimmedPhone,
        district: trimmedDistrict,
      };

      setProfile(fallbackProfile);
      const emailKey = fallbackProfile.email || 'default';
      localStorage.setItem(`${PROFILE_STORAGE_PREFIX}${emailKey}`, JSON.stringify(fallbackProfile));

      setToast({
        message:
          backendMsg ||
          'Backend rejected PUT /api/users/me (400). Saved locally for now.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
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

      <header style={styles.topBar}>
        <div style={styles.topBarInner}>
          <Link to="/dashboard" style={styles.brand}>
            <span style={styles.brandBadge}>✦</span>
            <span style={styles.brandText}>ServiceX Marketplace</span>
          </Link>

          <nav style={styles.navLinks}>
            <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
            <Link to="/create-listing" style={styles.navLink}>Add Listing</Link>
            <Link to="/services" style={styles.navLink}>Services</Link>
            <Link to="/products" style={styles.navLink}>Products</Link>
            <Link to="/bookings" style={styles.navLink}>Bookings</Link>
            <Link to="/messages" style={styles.navLink}>Messages</Link>
            <Link to="/profile" style={styles.navLinkActive}>Profile</Link>
          </nav>

          <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      <main style={styles.container}>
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
                  <span style={styles.badgeVerified}>Verified</span>
                </div>
                <p style={styles.workSub}>Buyer &amp; Seller Access</p>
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
                <li style={styles.skillItem} onClick={() => navigate('/services')}>
                  Browse Services
                </li>
                <li style={styles.skillItem} onClick={() => navigate('/products')}>
                  Browse Products
                </li>
              </ul>
            </div>
          </aside>

          {/* Right Main Content */}
          <section style={styles.main}>
            {/* Header Row */}
            <div style={styles.headerRow}>
              <div>
                <p style={styles.eyebrow}>MEMBER PROFILE</p>
                <div style={styles.nameRow}>
                  <h1 style={styles.name}>{profile.fullName || 'ServiceX Member'}</h1>
                  <span style={styles.location}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 4, color: '#F26419' }}>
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
                style={styles.workspaceBtn}
              >
                Dashboard
              </button>
            </div>

            {/* Action Buttons Row */}
            <div style={styles.actionRow}>
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                style={styles.actionPrimaryBtn}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit Profile
              </button>

              <button
                type="button"
                onClick={() => navigate('/messages')}
                style={styles.actionSecondaryBtn}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
                </svg>
                Messages
              </button>

              <button
                type="button"
                onClick={() => navigate('/create-listing')}
                style={styles.actionGhostBtn}
              >
                + Add Listing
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
                    <span style={styles.infoLabel}>Phone</span>
                    <span style={styles.infoAccent}>{profile.phoneNumber || 'Not provided'}</span>
                  </div>

                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>District / City</span>
                    <span style={styles.infoValue}>{profile.district || 'Not provided'}</span>
                  </div>

                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>E-mail</span>
                    <span style={styles.infoAccent}>{profile.email || 'Not provided'}</span>
                  </div>
                </div>

                <div style={styles.infoBlock}>
                  <h4 style={styles.infoHeading}>BASIC INFORMATION</h4>

                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Full Name</span>
                    <span style={styles.infoValue}>{profile.fullName || 'Not provided'}</span>
                  </div>

                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Account Role</span>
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
                    style={{ ...styles.input, backgroundColor: '#F1EFEA', color: '#64748B', cursor: 'not-allowed' }}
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
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#FAF9F6',
    color: '#0F172A',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  topBar: {
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #ECEAE4',
    position: 'sticky',
    top: 0,
    zIndex: 20,
  },
  topBarInner: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '14px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    flexWrap: 'wrap',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    color: '#0F172A',
    fontWeight: 700,
    fontSize: '18px',
  },
  brandBadge: {
    width: '32px',
    height: '32px',
    borderRadius: '999px',
    backgroundColor: '#F26419',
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
    gap: '20px',
    fontSize: '14px',
    flexWrap: 'wrap',
  },
  navLink: {
    textDecoration: 'none',
    color: '#475569',
    fontWeight: 500,
  },
  navLinkActive: {
    textDecoration: 'none',
    color: '#F26419',
    fontWeight: 700,
  },
  logoutBtn: {
    border: 'none',
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    padding: '8px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  container: {
    maxWidth: '1060px',
    margin: '0 auto',
    padding: '36px 24px 72px',
  },
  shell: {
    backgroundColor: '#FFFFFF',
    borderRadius: '20px',
    border: '1px solid #ECEAE4',
    padding: '36px',
    display: 'grid',
    gridTemplateColumns: '240px 1fr',
    gap: '44px',
    boxShadow: '0 8px 26px rgba(15, 23, 42, 0.04)',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
  },
  avatarBox: {
    width: '100%',
    aspectRatio: '1 / 1',
    background: 'linear-gradient(135deg, #F26419 0%, #EA580C 100%)',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 20px rgba(242, 100, 25, 0.22)',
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
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    color: '#FFFFFF',
    fontSize: '12px',
    fontWeight: 600,
    textAlign: 'center',
    padding: '7px 0',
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
    color: '#F26419',
    letterSpacing: '0.1em',
  },
  sectionLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#ECEAE4',
  },
  workItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '10px 12px',
    backgroundColor: '#FAF9F6',
    border: '1px solid #ECEAE4',
    borderRadius: '12px',
  },
  workTitleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  workTitle: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#0F172A',
  },
  badge: {
    backgroundColor: '#FFF7ED',
    color: '#C2410C',
    border: '1px solid #FDBA74',
    fontSize: '11px',
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: '999px',
  },
  badgeVerified: {
    backgroundColor: '#ECFDF5',
    color: '#047857',
    border: '1px solid #A7F3D0',
    fontSize: '11px',
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: '999px',
  },
  workSub: {
    margin: 0,
    fontSize: '12px',
    color: '#64748B',
  },
  skillList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  skillItem: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    padding: '7px 10px',
    borderRadius: '10px',
    backgroundColor: '#FAF9F6',
    border: '1px solid #ECEAE4',
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
  },
  eyebrow: {
    margin: '0 0 6px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.12em',
    color: '#F26419',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
    flexWrap: 'wrap',
  },
  nameRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '14px',
  },
  name: {
    margin: 0,
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '32px',
    fontWeight: 700,
    color: '#0F172A',
  },
  location: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '13px',
    color: '#64748B',
    fontWeight: 600,
    backgroundColor: '#FAF9F6',
    border: '1px solid #ECEAE4',
    padding: '4px 10px',
    borderRadius: '999px',
  },
  roleSubtitle: {
    margin: '6px 0 0',
    fontSize: '14px',
    fontWeight: 600,
    color: '#64748B',
  },
  workspaceBtn: {
    backgroundColor: '#FAF9F6',
    border: '1px solid #ECEAE4',
    borderRadius: '999px',
    padding: '8px 16px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#0F172A',
    cursor: 'pointer',
  },
  actionRow: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '22px',
  },
  actionPrimaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '999px',
    padding: '10px 20px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 6px 16px rgba(242, 100, 25, 0.24)',
  },
  actionSecondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#FFF7ED',
    color: '#C2410C',
    border: '1px solid #FDBA74',
    borderRadius: '999px',
    padding: '10px 18px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  actionGhostBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    border: '1px solid #ECEAE4',
    borderRadius: '999px',
    padding: '10px 18px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  tabBar: {
    display: 'flex',
    gap: '24px',
    marginTop: '28px',
    borderBottom: '1px solid #ECEAE4',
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
    color: '#64748B',
    cursor: 'pointer',
    marginBottom: '-1px',
  },
  tabActive: {
    color: '#0F172A',
    borderBottomColor: '#F26419',
  },
  tabBody: {
    paddingTop: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  infoBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '20px',
    backgroundColor: '#FAF9F6',
    border: '1px solid #ECEAE4',
    borderRadius: '16px',
  },
  infoHeading: {
    margin: '0 0 4px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.1em',
    color: '#F26419',
  },
  infoRow: {
    display: 'grid',
    gridTemplateColumns: '140px 1fr',
    alignItems: 'center',
    fontSize: '14px',
    gap: '12px',
  },
  infoLabel: {
    fontWeight: 600,
    color: '#64748B',
  },
  infoValue: {
    fontWeight: 600,
    color: '#0F172A',
  },
  infoAccent: {
    fontWeight: 600,
    color: '#C2410C',
  },
  form: {
    paddingTop: '24px',
    maxWidth: '460px',
  },
  group: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    fontWeight: 700,
    color: '#334155',
  },
  input: {
    width: '100%',
    height: '44px',
    padding: '0 14px',
    borderRadius: '12px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FAF9F6',
    fontSize: '14px',
    boxSizing: 'border-box',
    color: '#0F172A',
    outline: 'none',
  },
  btnRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '20px',
  },
  saveBtn: {
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '999px',
    padding: '11px 22px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 6px 16px rgba(242, 100, 25, 0.24)',
  },
  cancelBtn: {
    backgroundColor: '#FFFFFF',
    color: '#475569',
    border: '1px solid #ECEAE4',
    borderRadius: '999px',
    padding: '11px 20px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
};

export default Profile;