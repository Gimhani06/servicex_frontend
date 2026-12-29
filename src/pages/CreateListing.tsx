import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import OrderHistoryCard from '../components/OrderHistoryCard';
import MarketplaceCatalogPage from '../components/MarketplaceCatalogPage';
import { getListingImage } from '../utils/listingImages';

interface CategoryPreset {
  label: string;
  providers: string;
  badgeBg: string;
  symbol: string;
  isOther?: boolean;
}

const SERVICE_PRESETS: CategoryPreset[] = [
  { label: 'Home repairs', providers: '128 providers', badgeBg: '#E3ECE3', symbol: '🔨' },
  { label: 'Cleaning', providers: '84 providers', badgeBg: '#F4E4CE', symbol: '✨' },
  { label: 'Tutoring', providers: '62 providers', badgeBg: '#E4DFEE', symbol: '📘' },
  { label: 'Creative', providers: '97 providers', badgeBg: '#F0DFDA', symbol: '🖌️' },
  { label: 'Tech help', providers: '51 providers', badgeBg: '#DCE6E5', symbol: '💻' },
  { label: 'Handyman', providers: '106 providers', badgeBg: '#EFE3CA', symbol: '🔧' },
  { label: 'Others', providers: 'Custom category', badgeBg: '#ECEAE2', symbol: '➕', isOther: true },
];

const PRODUCT_PRESETS: CategoryPreset[] = [
  { label: 'Home & Living', providers: '94 listings', badgeBg: '#E3ECE3', symbol: '🛋️' },
  { label: 'Electronics', providers: '71 listings', badgeBg: '#DCE6E5', symbol: '🔌' },
  { label: 'Fashion & Apparel', providers: '112 listings', badgeBg: '#F0DFDA', symbol: '👗' },
  { label: 'Crafts & Decor', providers: '58 listings', badgeBg: '#F4E4CE', symbol: '🏺' },
  { label: 'Books & Study', providers: '43 listings', badgeBg: '#E4DFEE', symbol: '📚' },
  { label: 'Custom Product', providers: 'Custom category', badgeBg: '#ECEAE2', symbol: '📦', isOther: true },
];

const CreateListing: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const categoryInputRef = useRef<HTMLInputElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<'overview' | 'catalog' | 'post'>('overview');
  const [isSwitching, setIsSwitching] = useState<boolean>(false);

  const [title, setTitle] = useState<string>('');
  const [type, setType] = useState<'SERVICE' | 'PRODUCT'>('SERVICE');
  const [pricingType, setPricingType] = useState<'FIXED' | 'STARTING' | 'QUOTE'>('FIXED');
  const [condition, setCondition] = useState<'NEW' | 'USED'>('NEW');
  const [category, setCategory] = useState<string>('Home repairs');
  const [isCustomCategory, setIsCustomCategory] = useState<boolean>(false);
  const [price, setPrice] = useState<string>('');
  const [district, setDistrict] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const switchView = (nextMode: 'overview' | 'catalog' | 'post') => {
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    setIsSwitching(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setViewMode(nextMode);
      setIsSwitching(false);
    }, 150);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return setImage(null);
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
        category: category.trim() || 'Others',
        price: type === 'SERVICE' && pricingType === 'QUOTE' ? null : Number(price),
        location: district,
        description,
        ...(type === 'SERVICE' ? { pricingType } : { condition }),
      };
      await api.post('/api/listings', payload);
      navigate('/dashboard');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Failed to publish listing.');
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

  const handleSelectPreset = (preset: CategoryPreset, targetType: 'SERVICE' | 'PRODUCT') => {
    setType(targetType);
    if (preset.isOther) {
      setIsCustomCategory(true);
      setCategory('');
      if (viewMode === 'post') {
        requestAnimationFrame(() => {
          categoryInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          categoryInputRef.current?.focus();
        });
      }
      return;
    }
    setIsCustomCategory(false);
    setCategory(preset.label);
  };

  const formattedPriceLabel = (() => {
    const numeric = Number(price);
    if (!price || Number.isNaN(numeric)) {
      return type === 'SERVICE' && pricingType === 'QUOTE' ? 'Contact for quote' : 'Rs. 0';
    }
    if (type === 'SERVICE' && pricingType === 'QUOTE') return 'Contact for quote';
    if (type === 'SERVICE' && pricingType === 'STARTING') return `From Rs. ${numeric.toLocaleString()}`;
    return `Rs. ${numeric.toLocaleString()}`;
  })();

  const livePreviewImg = previewUrl || getListingImage(category, undefined, type, title);

  if (viewMode === 'catalog') {
    return (
      <div style={{ opacity: isSwitching ? 0.35 : 1, transition: 'opacity 150ms ease' }}>
        <div style={styles.catalogToolbar}>
          <button type="button" onClick={() => switchView('overview')} style={styles.secondaryPill}>
            ← Back to Orders &amp; Categories
          </button>
          <button type="button" onClick={() => switchView('post')} style={styles.primaryPill}>
            + Post a New Listing
          </button>
        </div>
        <MarketplaceCatalogPage />
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.topBar}>
        <div style={styles.topBarInner}>
          <Link to="/" style={styles.brand}>
            <span style={styles.brandBadge}>✦</span>
            <span style={styles.brandText}>ServiceX</span>
          </Link>
          <nav style={styles.navLinks}>
            <Link to="/services" style={styles.navLink}>Services</Link>
            <Link to="/products" style={styles.navLink}>Products</Link>
            <Link to="/bookings" style={styles.navLink}>Bookings</Link>
            <Link to="/messages" style={styles.navLink}>Messages</Link>
            <Link to="/profile" style={styles.navLink}>Profile</Link>
          </nav>
          <div style={styles.navActions}>
            <button
              type="button"
              onClick={() => switchView(viewMode === 'post' ? 'overview' : 'post')}
              style={styles.postToggleBtn}
            >
              {viewMode === 'post' ? 'Orders View' : '+ Post a New Listing'}
            </button>
            <button type="button" onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            <Link to="/dashboard" style={styles.workspacePill}>← Workspace</Link>
          </div>
        </div>
      </header>

      <main style={{ ...styles.container, opacity: isSwitching ? 0.35 : 1, transition: 'opacity 150ms ease' }}>
        {viewMode === 'overview' ? (
          <>
            <section style={styles.categorySection}>
              <p style={styles.eyebrow}>EXPLORE BY CATEGORY</p>
              <div style={styles.categoryHeader}>
                <h2 style={styles.serifHeading}>A little help goes a long way.</h2>
                <Link to="/services" style={styles.browseLink}>Browse all services →</Link>
              </div>
              <div style={styles.categoryGrid}>
                {SERVICE_PRESETS.map((preset) => {
                  const selected =
                    type === 'SERVICE' &&
                    (preset.isOther
                      ? isCustomCategory
                      : !isCustomCategory && category.toLowerCase() === preset.label.toLowerCase());
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      className="servicex-hover-box"
                      onClick={() => handleSelectPreset(preset, 'SERVICE')}
                      style={{ ...styles.categoryCard, ...(selected ? styles.categoryCardActive : {}) }}
                    >
                      <span style={{ ...styles.categoryIcon, backgroundColor: preset.badgeBg }}>{preset.symbol}</span>
                      <div style={styles.categoryTitle}>{preset.label}</div>
                      <div style={styles.categorySub}>{preset.providers}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section style={styles.categorySection}>
              <p style={styles.eyebrow}>PRODUCTS TO LIST</p>
              <div style={styles.categoryHeader}>
                <h2 style={styles.serifHeading}>Or share something you&apos;ve made.</h2>
                <Link to="/products" style={styles.browseLink}>Browse all products →</Link>
              </div>
              <div style={styles.categoryGrid}>
                {PRODUCT_PRESETS.map((preset) => {
                  const selected =
                    type === 'PRODUCT' &&
                    (preset.isOther
                      ? isCustomCategory
                      : !isCustomCategory && category.toLowerCase() === preset.label.toLowerCase());
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      className="servicex-hover-box"
                      onClick={() => handleSelectPreset(preset, 'PRODUCT')}
                      style={{ ...styles.categoryCard, ...(selected ? styles.categoryCardActive : {}) }}
                    >
                      <span style={{ ...styles.categoryIcon, backgroundColor: preset.badgeBg }}>{preset.symbol}</span>
                      <div style={styles.categoryTitle}>{preset.label}</div>
                      <div style={styles.categorySub}>{preset.providers}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            <div style={styles.ordersBelowLists}>
              <OrderHistoryCard orders={[]} onStartOrdering={() => switchView('catalog')} />
            </div>
          </>
        ) : (
          <section style={styles.workspaceGrid}>
            <div style={styles.formCard}>
              <div style={styles.formHeader}>
                <p style={styles.eyebrow}>CREATE &amp; PUBLISH</p>
                <h1 style={styles.formTitle}>Post a New Listing</h1>
                <p style={styles.formSubtitle}>Publish a service or product ad to the ServiceX marketplace.</p>
              </div>
              {error && <div style={styles.errorBox}>{error}</div>}
              <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.rowTwo}>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Listing Type</label>
                    <select value={type} onChange={(e) => setType(e.target.value as 'SERVICE' | 'PRODUCT')} style={styles.input}>
                      <option value="SERVICE">Service Ad</option>
                      <option value="PRODUCT">Product Ad</option>
                    </select>
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Category</label>
                    <input
                      ref={categoryInputRef}
                      type="text"
                      placeholder={isCustomCategory ? 'Enter custom category' : 'Home repairs'}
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
                    ref={titleInputRef}
                    type="text"
                    placeholder="e.g., Interior painting & finishing"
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
                      placeholder={type === 'SERVICE' && pricingType === 'QUOTE' ? 'Quote (no price)' : 'e.g., 4500'}
                      value={type === 'SERVICE' && pricingType === 'QUOTE' ? '' : price}
                      onChange={(e) => setPrice(e.target.value)}
                      disabled={type === 'SERVICE' && pricingType === 'QUOTE'}
                      required={!(type === 'SERVICE' && pricingType === 'QUOTE')}
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>District / City</label>
                    <input type="text" placeholder="e.g., Colombo 05, Kandy" value={district} onChange={(e) => setDistrict(e.target.value)} required style={styles.input} />
                  </div>
                </div>
                {type === 'SERVICE' ? (
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Pricing Type</label>
                    <select value={pricingType} onChange={(e) => setPricingType(e.target.value as 'FIXED' | 'STARTING' | 'QUOTE')} style={styles.input}>
                      <option value="FIXED">Fixed Price</option>
                      <option value="STARTING">Starting From</option>
                      <option value="QUOTE">Custom Quote</option>
                    </select>
                  </div>
                ) : (
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Product Condition</label>
                    <select value={condition} onChange={(e) => setCondition(e.target.value as 'NEW' | 'USED')} style={styles.input}>
                      <option value="NEW">New</option>
                      <option value="USED">Used</option>
                    </select>
                  </div>
                )}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} required style={styles.textarea} />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Cover Image (Max 5 MB)</label>
                  <div style={styles.uploadBox}>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} style={{ fontSize: '13px', color: '#475569' }} />
                    {image && (
                      <button type="button" onClick={() => setImage(null)} style={styles.removeImgBtn}>Remove</button>
                    )}
                  </div>
                </div>
                <div style={styles.actionsRow}>
                  <button type="button" onClick={() => switchView('overview')} style={styles.cancelBtn}>Back to Orders</button>
                  <button type="submit" disabled={loading} style={styles.publishBtn}>
                    {loading ? 'Publishing...' : 'Publish Listing'}
                  </button>
                </div>
              </form>
            </div>

            <aside style={styles.previewCard} onClick={() => titleInputRef.current?.focus()}>
              <div style={styles.previewImgWrap} onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                {livePreviewImg && <img src={livePreviewImg} alt={title || 'Preview'} style={styles.previewImg} />}
                <span style={styles.previewBadge}>{formattedPriceLabel}</span>
              </div>
              <div style={styles.previewBody}>
                <div style={styles.previewMeta}>{category || 'Others'} • {district || 'Sri Lanka'}</div>
                <h3 style={styles.previewTitle}>{title || 'Your listing title'}</h3>
                <p style={styles.previewDesc}>{description || 'Your description will appear here.'}</p>
              </div>
            </aside>
          </section>
        )}
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', backgroundColor: '#FAF9F6', color: '#0F172A', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
  catalogToolbar: { maxWidth: '1240px', margin: '0 auto', padding: '16px 24px 0', display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' },
  secondaryPill: { border: '1px solid #ECEAE4', backgroundColor: '#FFFFFF', color: '#0F172A', padding: '9px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
  primaryPill: { border: 'none', backgroundColor: '#F26419', color: '#FFFFFF', padding: '9px 18px', borderRadius: '999px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' },
  topBar: { backgroundColor: '#FFFFFF', borderBottom: '1px solid #ECEAE4', position: 'sticky', top: 0, zIndex: 20 },
  topBarInner: { maxWidth: '1240px', margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  brand: { display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#0F172A', fontWeight: 700, fontSize: '18px' },
  brandBadge: { width: '32px', height: '32px', borderRadius: '999px', backgroundColor: '#F26419', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: '14px' },
  brandText: { letterSpacing: '-0.02em' },
  navLinks: { display: 'flex', alignItems: 'center', gap: '22px', fontSize: '14px', flexWrap: 'wrap' },
  navLink: { textDecoration: 'none', color: '#475569', fontWeight: 500 },
  navActions: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  postToggleBtn: { border: 'none', backgroundColor: '#F26419', color: '#FFFFFF', padding: '8px 14px', borderRadius: '999px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' },
  logoutBtn: { border: '1px solid #ECEAE4', backgroundColor: '#FFFFFF', color: '#0F172A', padding: '8px 14px', borderRadius: '999px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
  workspacePill: { textDecoration: 'none', backgroundColor: '#0F172A', color: '#FFFFFF', padding: '9px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 600 },
  container: { maxWidth: '1240px', margin: '0 auto', padding: '40px 24px 72px' },
  categorySection: { marginBottom: '44px' },
  ordersBelowLists: { marginTop: '36px' },
  eyebrow: { margin: '0 0 8px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', color: '#F26419', textAlign: 'center' },
  categoryHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px', marginBottom: '22px', flexWrap: 'wrap' },
  serifHeading: { margin: 0, fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '34px', lineHeight: 1.15, fontWeight: 700, color: '#0F172A' },
  browseLink: { textDecoration: 'none', color: '#F26419', fontSize: '14px', fontWeight: 600 },
  categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' },
  categoryCard: { backgroundColor: '#FFFFFF', border: '1px solid #ECEAE4', borderRadius: '16px', padding: '20px 18px', textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '10px', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)' },
  categoryCardActive: { backgroundColor: '#FFF7ED', borderColor: '#F26419', boxShadow: '0 0 0 2px rgba(242, 100, 25, 0.18)' },
  categoryIcon: { width: '38px', height: '38px', borderRadius: '11px', display: 'grid', placeItems: 'center', fontSize: '17px' },
  categoryTitle: { fontSize: '14px', fontWeight: 700, color: '#0F172A' },
  categorySub: { fontSize: '12px', color: '#64748B' },
  workspaceGrid: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(300px, 1fr)', gap: '28px', alignItems: 'start' },
  formCard: { backgroundColor: '#FFFFFF', border: '1px solid #ECEAE4', borderRadius: '22px', padding: '38px 36px 34px', boxShadow: '0 8px 26px rgba(15, 23, 42, 0.04)' },
  formHeader: { marginBottom: '26px', textAlign: 'center' },
  formTitle: { margin: 0, fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '34px', color: '#0F172A' },
  formSubtitle: { margin: '8px 0 0', fontSize: '14px', color: '#64748B' },
  errorBox: { backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', padding: '10px 14px', borderRadius: '12px', fontSize: '13px', marginBottom: '12px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  rowTwo: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '18px' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '7px' },
  label: { fontSize: '13px', fontWeight: 700, color: '#1E293B', textAlign: 'center' },
  input: { height: '46px', padding: '0 16px', borderRadius: '12px', border: '1px solid #ECEAE4', fontSize: '14px', color: '#0F172A', backgroundColor: '#FAF9F6', outline: 'none' },
  textarea: { padding: '13px 16px', borderRadius: '12px', border: '1px solid #ECEAE4', fontSize: '14px', color: '#0F172A', backgroundColor: '#FAF9F6', outline: 'none', fontFamily: 'inherit', resize: 'vertical' },
  uploadBox: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '14px 16px', borderRadius: '12px', border: '1.5px dashed #ECEAE4', backgroundColor: '#FAF9F6' },
  removeImgBtn: { border: 'none', backgroundColor: '#FEE2E2', color: '#DC2626', padding: '5px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  actionsRow: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginTop: '10px' },
  cancelBtn: { padding: '12px 24px', borderRadius: '999px', border: '1px solid #ECEAE4', backgroundColor: '#FFFFFF', color: '#475569', fontSize: '14px', fontWeight: 600, cursor: 'pointer' },
  publishBtn: { padding: '13px 28px', borderRadius: '999px', border: 'none', backgroundColor: '#F26419', color: '#FFFFFF', fontSize: '14px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 6px 16px rgba(242, 100, 25, 0.25)' },
  previewCard: { backgroundColor: '#FFFFFF', border: '1px solid #ECEAE4', borderRadius: '18px', overflow: 'hidden', cursor: 'pointer', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)' },
  previewImgWrap: { position: 'relative', height: '200px', backgroundColor: '#EAE7DE' },
  previewImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  previewBadge: { position: 'absolute', top: '12px', right: '12px', backgroundColor: '#F26419', color: '#FFFFFF', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700 },
  previewBody: { padding: '18px' },
  previewMeta: { fontSize: '12px', color: '#64748B', marginBottom: '6px' },
  previewTitle: { margin: '0 0 6px', fontSize: '18px', fontWeight: 700, color: '#0F172A' },
  previewDesc: { margin: 0, fontSize: '13px', color: '#64748B', lineHeight: 1.5 },
};

export default CreateListing;