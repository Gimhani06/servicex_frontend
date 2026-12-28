import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CreateListing: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [title, setTitle] = useState<string>('');
  const [type, setType] = useState<'SERVICE' | 'PRODUCT'>('SERVICE');
  const [pricingType, setPricingType] = useState<'FIXED' | 'STARTING' | 'QUOTE'>('FIXED');
  const [condition, setCondition] = useState<'NEW' | 'USED'>('NEW');
  const [category, setCategory] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [district, setDistrict] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setImage(null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be under 5 MB.');
      return;
    }
    setError('');
    setImage(file);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        title,
        type,
        category,
        price: Number(price),
        location: district,
        description,
        ...(type === 'SERVICE' ? { pricingType } : { condition }),
      };

      await api.post('/api/listings', payload);
      navigate('/dashboard');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            'Failed to publish listing. Check backend connection.'
        );
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.brand}>
            <span style={styles.brandLogo}>★</span>
            <span style={styles.brandName}>ServiceX</span>
          </div>

          <nav style={styles.navList}>
            <Link to="/" style={styles.navItem}>
              <span>⊞</span> Home Marketplace
            </Link>
            <Link to="/dashboard" style={styles.navItem}>
              <span>📄</span> My Listings
            </Link>
            <Link to="/dashboard" style={styles.navItem}>
              <span>📅</span> Booking Requests
            </Link>
            <Link to="/create-listing" style={styles.navItemActive}>
              <span>➕</span> Post New Ad
            </Link>
            <Link to="/messages" style={styles.navItem}>
              <span>💬</span> Messages
            </Link>
          </nav>
        </div>

        <button onClick={handleLogout} style={styles.logoutBtn}>
          <span>↪</span> Logout
        </button>
      </aside>

      <div style={styles.mainWrapper}>
        <header style={styles.topHeader}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#64748B' }}>
            Create &amp; Publish Listing
          </div>

          <div style={styles.profilePill}>
            <div style={styles.avatar}>SX</div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                Member Workspace
              </div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                ServiceX Seller
              </div>
            </div>
          </div>
        </header>

        <main style={styles.contentArea}>
          <div style={styles.titleRow}>
            <div>
              <h1 style={styles.pageTitle}>Post a New Listing</h1>
              <p style={styles.pageSubtitle}>
                Publish a new service or product advertisement to the ServiceX marketplace
              </p>
            </div>
            <Link to="/dashboard" style={styles.backBtn}>
              ← Back to Workspace
            </Link>
          </div>

          <div style={styles.formCard}>
            <div style={styles.floatingBadge}>
              {type === 'SERVICE' ? '🛠️' : '📦'}
            </div>

            {error && <div style={styles.errorBox}>{error}</div>}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.rowTwo}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Listing Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as 'SERVICE' | 'PRODUCT')}
                    style={styles.input}
                  >
                    <option value="SERVICE">Service Ad</option>
                    <option value="PRODUCT">Product Ad</option>
                  </select>
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Category</label>
                  <input
                    type="text"
                    placeholder="e.g., Plumbing, Electronics, Tutoring"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Listing Title</label>
                <input
                  type="text"
                  placeholder="e.g., Home Electrical & Wiring Repair"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.rowTwo}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Price (LKR)</label>
                  <input
                    type="number"
                    placeholder="e.g., 2500"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>District / City</label>
                  <input
                    type="text"
                    placeholder="e.g., Colombo, Kandy, Kelaniya"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    required
                    style={styles.input}
                  />
                </div>
              </div>

              {type === 'SERVICE' ? (
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Pricing Type</label>
                  <select
                    value={pricingType}
                    onChange={(e) =>
                      setPricingType(e.target.value as 'FIXED' | 'STARTING' | 'QUOTE')
                    }
                    style={styles.input}
                  >
                    <option value="FIXED">Fixed Price</option>
                    <option value="STARTING">Starting From</option>
                    <option value="QUOTE">Custom Quote</option>
                  </select>
                </div>
              ) : (
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Product Condition</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as 'NEW' | 'USED')}
                    style={styles.input}
                  >
                    <option value="NEW">New</option>
                    <option value="USED">Used</option>
                  </select>
                </div>
              )}

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  placeholder="Describe your service experience, inclusions, or product condition..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                  style={styles.textarea}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Cover Image (Max 5 MB)</label>
                <div style={styles.uploadBox}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ fontSize: '13px', color: '#475569' }}
                  />
                  {image && (
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      style={styles.removeImgBtn}
                    >
                      Remove
                    </button>
                  )}
                </div>

                {previewUrl && (
                  <div style={styles.previewWrapper}>
                    <img
                      src={previewUrl}
                      alt="Listing preview"
                      style={styles.previewImage}
                    />
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#64748B',
                        marginTop: '6px',
                      }}
                    >
                      Preview: <strong>{image?.name}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div style={styles.actionsRow}>
                <Link to="/dashboard" style={styles.cancelBtn}>
                  Cancel
                </Link>
                <button type="submit" disabled={loading} style={styles.publishBtn}>
                  {loading ? 'Publishing...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  shell: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#F4F7FA',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  sidebar: {
    width: '230px',
    backgroundColor: '#FFFFFF',
    borderRight: '1px solid #EEF2F6',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0 12px 28px',
  },
  brandLogo: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: '#00A8E8',
    color: '#FFFFFF',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
  },
  brandName: {
    fontSize: '17px',
    fontWeight: 700,
    color: '#1E293B',
  },
  navList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 16px',
    borderRadius: '10px',
    color: '#64748B',
    fontSize: '14px',
    fontWeight: 500,
    textDecoration: 'none',
  },
  navItemActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 16px',
    borderRadius: '10px',
    backgroundColor: '#00A8E8',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: 600,
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(0, 168, 232, 0.25)',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 16px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748B',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  mainWrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  topHeader: {
    height: '68px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #EEF2F6',
    padding: '0 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profilePill: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#1E293B',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentArea: {
    padding: '28px 32px',
  },
  titleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '20px',
    borderBottom: '1px solid #E2E8F0',
    marginBottom: '36px',
  },
  pageTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#1E293B',
    margin: 0,
  },
  pageSubtitle: {
    fontSize: '12px',
    color: '#94A3B8',
    margin: '4px 0 0',
  },
  backBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    color: '#475569',
    fontSize: '13px',
    fontWeight: 600,
    textDecoration: 'none',
  },
  formCard: {
    position: 'relative',
    maxWidth: '680px',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    borderRadius: '20px',
    padding: '42px 32px 32px',
    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.05)',
    border: '1px solid #F1F5F9',
  },
  floatingBadge: {
    position: 'absolute',
    top: '-22px',
    left: '32px',
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#00A8E8',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    boxShadow: '0 6px 16px rgba(0, 168, 232, 0.3)',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '13px',
    marginBottom: '18px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  rowTwo: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#475569',
  },
  input: {
    height: '42px',
    padding: '0 14px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    fontSize: '14px',
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    outline: 'none',
  },
  textarea: {
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    fontSize: '14px',
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  uploadBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderRadius: '10px',
    border: '1.5px dashed #CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  removeImgBtn: {
    border: 'none',
    backgroundColor: '#FEE2E2',
    color: '#EF4444',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  previewWrapper: {
    marginTop: '10px',
    padding: '10px',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
    textAlign: 'center',
  },
  previewImage: {
    maxHeight: '180px',
    maxWidth: '100%',
    borderRadius: '8px',
    objectFit: 'cover',
  },
  actionsRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '8px',
  },
  cancelBtn: {
    padding: '11px 20px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    color: '#64748B',
    fontSize: '14px',
    fontWeight: 600,
    textDecoration: 'none',
  },
  publishBtn: {
    padding: '11px 26px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#00A8E8',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0, 168, 232, 0.28)',
  },
};

export default CreateListing;