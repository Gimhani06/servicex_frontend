import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

export interface ProductListing {
  id: string | number;
  ownerId?: string | number;
  title: string;
  type?: 'SERVICE' | 'PRODUCT';
  category: string;
  price?: number;
  condition?: string;
  location?: string;
  district?: string;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
}

const getProductImage = (category: string, imageUrl?: string): string => {
  if (imageUrl) return imageUrl;

  const key = (category || '').toLowerCase();
  if (key.includes('phone') || key.includes('tech') || key.includes('electron')) {
    return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=60';
  }
  if (key.includes('watch') || key.includes('access')) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=60';
  }
  if (key.includes('home') || key.includes('decor') || key.includes('furniture')) {
    return 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=60';
  }
  return 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=60';
};

const extractBookingError = (err: unknown): string => {
  if (!axios.isAxiosError(err)) {
    return 'Unable to submit booking right now.';
  }
  const data = err.response?.data as
    | {
        message?: string;
        fieldErrors?: Record<string, string>;
        errors?: Array<{ field?: string; defaultMessage?: string }>;
      }
    | undefined;

  if (data?.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
    return Object.entries(data.fieldErrors)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(' | ');
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors
      .map((e) => (e.field ? `${e.field}: ${e.defaultMessage || 'invalid'}` : e.defaultMessage || 'invalid'))
      .join(' | ');
  }
  return data?.message || err.message || 'Unable to submit booking right now.';
};

const ProductsPage: React.FC = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState<ProductListing[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const [bookingItem, setBookingItem] = useState<ProductListing | null>(null);
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [bookingMessage, setBookingMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string>('');

  const minDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/listings', {
        params: { type: 'PRODUCT', size: 100, sortBy: 'newest' },
      });
      const raw = res.data;
      const list: ProductListing[] = Array.isArray(raw) ? raw : raw?.content || [];
      setProducts(list.filter((item) => !item.type || item.type === 'PRODUCT'));
    } catch {
      setError('Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const loc = (item.location || item.district || '').toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        loc.includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, selectedCategory]);

  const openBookingModal = (item: ProductListing) => {
    setBookingItem(item);
    setPreferredDate('');
    setBookingMessage('');
    setBookingError('');
  };

  const closeBookingModal = () => {
    if (submitting) return;
    setBookingItem(null);
    setBookingError('');
  };

  const handleMessageClick = (item: ProductListing) => {
    navigate('/messages', {
      state: {
        listingId: item.id,
        recipientId: item.ownerId,
        listingTitle: item.title,
      },
    });
  };

  const handleConfirmBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bookingItem || submitting) return;

    setSubmitting(true);
    setBookingError('');

    try {
      const res = await api.post('/api/bookings', {
        listingId: bookingItem.id,
        preferredDate,
        message: bookingMessage.trim(),
      });

      const bookedTitle = bookingItem.title;
      setBookingItem(null);

      navigate('/bookings', {
        state: {
          bookedNotice: `Booking submitted for "${bookedTitle}".`,
          bookingId: res.data?.id,
        },
      });
    } catch (err) {
      setBookingError(extractBookingError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <Link to="/dashboard" style={styles.brand}>
            ServiceX Marketplace
          </Link>
          <nav style={styles.nav}>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            <Link to="/services" style={styles.link}>Services</Link>
            <Link to="/products" style={styles.linkActive}>Products</Link>
            <Link to="/bookings" style={styles.link}>Bookings</Link>
            <Link to="/messages" style={styles.link}>Messages</Link>
          </nav>
        </div>
      </header>

      <main style={styles.container}>
        <div style={styles.topRow}>
          <div>
            <h1 style={styles.title}>Products</h1>
            <p style={styles.subtitle}>Reserve a product or message the seller.</p>
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            style={styles.search}
          />
        </div>

        <div style={styles.chips}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                ...styles.chip,
                ...(selectedCategory === cat ? styles.chipActive : {}),
              }}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        {error && (
          <div style={styles.errorBanner}>
            <span>{error}</span>
            <button type="button" onClick={loadProducts} style={styles.retryBtn}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <p style={styles.muted}>Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p style={styles.muted}>No products found.</p>
        ) : (
          <div style={styles.grid}>
            {filteredProducts.map((item) => {
              const imgSrc = getProductImage(
                item.category,
                item.imageUrls?.[0] || item.imageUrl
              );
              const loc = item.location || item.district || 'Sri Lanka';
              const priceText = `Rs. ${Number(item.price || 0).toLocaleString()}`;

              return (
                <article key={item.id} style={styles.card}>
                  <div style={styles.media}>
                    <img src={imgSrc} alt={item.title} style={styles.img} />
                    <span style={styles.badge}>{priceText}</span>
                  </div>
                  <div style={styles.body}>
                    <div style={styles.meta}>
                      {item.category} • {loc}
                      {item.condition ? ` • ${item.condition}` : ''}
                    </div>
                    <h2 style={styles.cardTitle}>{item.title}</h2>
                    <p style={styles.desc}>
                      {item.description || 'Product available to book or inquire about.'}
                    </p>
                    <div style={styles.actions}>
                      <button
                        type="button"
                        onClick={() => openBookingModal(item)}
                        style={styles.bookBtn}
                      >
                        Book
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMessageClick(item)}
                        style={styles.msgBtn}
                      >
                        Message
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {bookingItem && (
        <div style={styles.backdrop} onClick={closeBookingModal}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Book: {bookingItem.title}</h3>
            <form onSubmit={handleConfirmBooking} style={styles.form}>
              <label style={styles.label}>
                Preferred Date
                <input
                  type="date"
                  required
                  min={minDate}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  style={styles.input}
                />
              </label>
              <label style={styles.label}>
                Message
                <textarea
                  rows={3}
                  value={bookingMessage}
                  onChange={(e) => setBookingMessage(e.target.value)}
                  placeholder="Share pickup/delivery details..."
                  style={styles.textarea}
                />
              </label>
              {bookingError && (
                <div role="alert" style={styles.modalError}>
                  {bookingError}
                </div>
              )}
              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={closeBookingModal}
                  disabled={submitting}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={styles.submitBtn}
                >
                  {submitting ? 'Booking...' : 'Confirm Booking'}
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
  page: { minHeight: '100vh', backgroundColor: '#FAF9F6', color: '#0F172A' },
  header: { backgroundColor: '#FFFFFF', borderBottom: '1px solid #ECEAE4' },
  headerInner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '14px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  brand: { textDecoration: 'none', color: '#0F172A', fontWeight: 800, fontSize: '18px' },
  nav: { display: 'flex', gap: '18px', fontSize: '14px', flexWrap: 'wrap' },
  link: { textDecoration: 'none', color: '#475569', fontWeight: 500 },
  linkActive: { textDecoration: 'none', color: '#F26419', fontWeight: 700 },
  container: { maxWidth: '1200px', margin: '0 auto', padding: '28px 24px 64px' },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
    marginBottom: '14px',
  },
  title: { margin: 0, fontSize: '30px' },
  subtitle: { margin: '4px 0 0', color: '#64748B', fontSize: '14px' },
  search: {
    height: '40px',
    padding: '0 14px',
    borderRadius: '999px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FFFFFF',
    minWidth: '240px',
  },
  chips: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' },
  chip: {
    border: '1px solid #ECEAE4',
    backgroundColor: '#FFFFFF',
    color: '#475569',
    padding: '6px 14px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  chipActive: { border: '1px solid #F26419', backgroundColor: '#F26419', color: '#FFFFFF' },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '12px',
    padding: '12px 16px',
    marginBottom: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  retryBtn: {
    border: '1px solid #FCA5A5',
    backgroundColor: '#FFFFFF',
    color: '#DC2626',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  muted: { color: '#64748B', textAlign: 'center', padding: '32px 0' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: '18px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '16px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  media: { position: 'relative', height: '175px', backgroundColor: '#EAE7DE' },
  img: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  badge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    fontSize: '12px',
    fontWeight: 700,
    padding: '5px 12px',
    borderRadius: '999px',
  },
  body: { padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 },
  meta: { fontSize: '12px', color: '#64748B', marginBottom: '4px' },
  cardTitle: { margin: '0 0 6px', fontSize: '18px', fontWeight: 700 },
  desc: { margin: '0 0 14px', fontSize: '13px', color: '#64748B', flex: 1 },
  actions: { display: 'flex', gap: '8px' },
  bookBtn: {
    flex: 1,
    border: 'none',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    padding: '10px 12px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  msgBtn: {
    flex: 1,
    border: '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    padding: '10px 12px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    display: 'grid',
    placeItems: 'center',
    padding: '16px',
    zIndex: 60,
  },
  modalCard: {
    width: '100%',
    maxWidth: '460px',
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    padding: '24px',
    border: '1px solid #ECEAE4',
  },
  modalTitle: { margin: '0 0 14px', fontSize: '20px', fontWeight: 700 },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  label: { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', fontWeight: 700 },
  input: {
    height: '40px',
    padding: '0 12px',
    borderRadius: '10px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FAF9F6',
    fontSize: '14px',
  },
  textarea: {
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FAF9F6',
    fontSize: '14px',
    fontFamily: 'inherit',
  },
  modalError: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '10px',
    padding: '10px 12px',
    fontSize: '13px',
  },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' },
  cancelBtn: {
    border: '1px solid #ECEAE4',
    backgroundColor: '#FFFFFF',
    color: '#475569',
    padding: '9px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  submitBtn: {
    border: 'none',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    padding: '9px 18px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
  },
};

export default ProductsPage;