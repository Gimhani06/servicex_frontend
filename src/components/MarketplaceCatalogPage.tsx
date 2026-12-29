import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { getListingImage } from '../utils/listingImages';

export interface MarketplaceListing {
  id: string;
  ownerId?: string | number;
  title: string;
  type: 'SERVICE' | 'PRODUCT';
  category: string;
  price: number;
  location?: string;
  district?: string;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
  pricingType?: 'FIXED' | 'STARTING' | 'QUOTE';
  condition?: 'NEW' | 'USED';
}

interface MarketplaceCatalogPageProps {
  listingType?: 'SERVICE' | 'PRODUCT';
  heading?: string;
  subtitle?: string;
  categories?: string[];
  emptyMessage?: string;
}

const matchesCategory = (itemCategory = '', selected = 'All'): boolean => {
  if (selected === 'All') return true;
  const itemCat = itemCategory.trim().toLowerCase();
  const sel = selected.trim().toLowerCase();

  if (sel === 'others' || sel === 'custom product') {
    const known = [
      'tutor',
      'repair',
      'clean',
      'creative',
      'tech',
      'handyman',
      'home & living',
      'electron',
      'fashion',
      'apparel',
      'craft',
      'decor',
      'book',
      'study',
    ];
    return !known.some((k) => itemCat.includes(k));
  }

  return itemCat === sel || itemCat.includes(sel) || sel.includes(itemCat);
};

const formatPrice = (item: MarketplaceListing): string => {
  if (item.type === 'SERVICE' && item.pricingType === 'QUOTE') {
    return 'Quote';
  }
  const amount = Number(item.price || 0).toLocaleString();
  if (item.type === 'SERVICE' && item.pricingType === 'STARTING') {
    return `From Rs. ${amount}`;
  }
  return `Rs. ${amount}`;
};

const MarketplaceCatalogPage: React.FC<MarketplaceCatalogPageProps> = ({
  listingType = 'SERVICE',
  heading = 'Our Services',
  subtitle = 'Browse our selection of services by category.',
  categories = [],
  emptyMessage = 'No items in this category yet.',
}) => {
  const navigate = useNavigate();

  const [items, setItems] = useState<MarketplaceListing[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const [bookingTarget, setBookingTarget] = useState<MarketplaceListing | null>(null);
  const [preferredDate, setPreferredDate] = useState<string>('');
  const [bookingNote, setBookingNote] = useState<string>('');
  const [bookingSubmitting, setBookingSubmitting] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string>('');

  useEffect(() => {
    setSelectedCategory('All');
  }, [listingType]);

  useEffect(() => {
    let active = true;

    const loadListings = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/listings');
        const data = res.data;
        const list: MarketplaceListing[] = Array.isArray(data)
          ? data
          : data?.content || [];
        if (active) {
          setItems(list.filter((item) => item.type === listingType));
        }
      } catch {
        if (active) {
          setError('Unable to load listings right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadListings();
    return () => {
      active = false;
    };
  }, [listingType]);

  const filterTabs = useMemo(
    () => ['All', ...(Array.isArray(categories) ? categories : [])],
    [categories]
  );

  const filteredItems = useMemo(
    () => items.filter((item) => matchesCategory(item.category, selectedCategory)),
    [items, selectedCategory]
  );

  const openBookingModal = (item: MarketplaceListing) => {
    setBookingError('');
    setPreferredDate('');
    setBookingNote('');
    setBookingTarget(item);
  };

  const handleBookingSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bookingTarget || bookingSubmitting) return;
    setBookingSubmitting(true);
    setBookingError('');
    try {
      const res = await api.post('/api/bookings', {
        listingId: bookingTarget.id,
        preferredDate,
        message: bookingNote.trim(),
      });
      const bookedTitle = bookingTarget.title;
      setBookingTarget(null);
      navigate('/bookings', {
        state: {
          bookedNotice: `Booking submitted for "${bookedTitle}".`,
          bookingId: res.data?.id,
        },
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setBookingError(err.response?.data?.message || 'Could not submit booking.');
      } else {
        setBookingError('Could not submit booking.');
      }
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleMessage = (item: MarketplaceListing) => {
    navigate('/messages', {
      state: {
        listingId: item.id,
        listingTitle: item.title,
        recipientId: item.ownerId,
      },
    });
  };

  const minBookingDate = new Date().toISOString().split('T')[0];

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.heading}>{heading}</h1>
          <p style={styles.subtitle}>{subtitle}</p>
        </div>

        <div style={styles.filterRow}>
          {filterTabs.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  ...styles.filterPill,
                  ...(active ? styles.filterPillActive : {}),
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div style={styles.divider} />

        {loading ? (
          <p style={styles.statusText}>Loading...</p>
        ) : error ? (
          <div style={styles.errorBox}>{error}</div>
        ) : (
          <>
            <p style={styles.countText}>
              Showing {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'item' : 'items'}
            </p>

            {filteredItems.length === 0 ? (
              <div style={styles.emptyBox}>{emptyMessage}</div>
            ) : (
              <div style={styles.grid}>
                {filteredItems.map((item) => {
                  const imgSrc = getListingImage(
                    item.category,
                    item.imageUrl || item.imageUrls?.[0],
                    item.type,
                    item.title
                  );
                  const showImg = Boolean(imgSrc) && !brokenImages[item.id];
                  const locationText = item.location || item.district || 'Sri Lanka';

                  return (
                    <article key={item.id} style={styles.card}>
                      <div style={styles.imageWrap}>
                        {showImg ? (
                          <img
                            src={imgSrc}
                            alt={item.title}
                            style={styles.image}
                            onError={() =>
                              setBrokenImages((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                          />
                        ) : (
                          <span style={styles.fallbackIcon}>
                            {listingType === 'SERVICE' ? '🛠️' : '📦'}
                          </span>
                        )}
                        <span style={styles.priceBadge}>{formatPrice(item)}</span>
                      </div>

                      <div style={styles.cardBody}>
                        <div style={styles.meta}>
                          {item.category} • {locationText}
                        </div>
                        <h3 style={styles.title}>{item.title}</h3>
                        <p style={styles.description}>
                          {item.description || 'No description provided.'}
                        </p>

                        <div style={styles.actionsRow}>
                          <button
                            type="button"
                            onClick={() => openBookingModal(item)}
                            style={styles.bookBtn}
                          >
                            Book
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMessage(item)}
                            style={styles.messageBtn}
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
          </>
        )}
      </div>

      {bookingTarget && (
        <div
          style={styles.modalBackdrop}
          onClick={() => !bookingSubmitting && setBookingTarget(null)}
        >
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Book: {bookingTarget.title}</h3>
            <form onSubmit={handleBookingSubmit} style={styles.modalForm}>
              <label style={styles.modalLabel}>
                Preferred Date
                <input
                  type="date"
                  required
                  min={minBookingDate}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  style={styles.modalInput}
                />
              </label>
              <label style={styles.modalLabel}>
                Message
                <textarea
                  rows={3}
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="Add any details for the provider..."
                  style={styles.modalTextarea}
                />
              </label>
              {bookingError && <div style={styles.errorBox}>{bookingError}</div>}
              <div style={styles.modalActions}>
                <button
                  type="button"
                  disabled={bookingSubmitting}
                  onClick={() => setBookingTarget(null)}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  style={styles.confirmBtn}
                >
                  {bookingSubmitting ? 'Booking...' : 'Confirm Booking'}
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
    minHeight: '85vh',
    backgroundColor: '#FAF9F6',
    color: '#0F172A',
    padding: '32px 24px 64px',
  },
  container: {
    maxWidth: '1240px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '26px',
  },
  heading: {
    margin: '0 0 8px',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '40px',
    fontWeight: 700,
    color: '#0F172A',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    margin: 0,
    fontSize: '15px',
    color: '#64748B',
  },
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '22px',
  },
  filterPill: {
    padding: '8px 18px',
    borderRadius: '999px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  filterPillActive: {
    backgroundColor: '#F26419',
    borderColor: '#F26419',
    color: '#FFFFFF',
  },
  divider: {
    height: '1px',
    backgroundColor: '#ECEAE4',
    marginBottom: '18px',
  },
  countText: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#64748B',
    margin: '0 0 22px',
  },
  statusText: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: '14px',
    padding: '40px 0',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '10px',
    padding: '12px 16px',
    fontSize: '14px',
    textAlign: 'center',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    padding: '48px 20px',
    textAlign: 'center',
    color: '#64748B',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '22px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '16px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    height: '200px',
    backgroundColor: '#EAE7DE',
    display: 'grid',
    placeItems: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  fallbackIcon: {
    fontSize: '34px',
  },
  priceBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: 700,
    padding: '6px 14px',
    borderRadius: '999px',
    boxShadow: '0 4px 10px rgba(242, 100, 25, 0.28)',
  },
  cardBody: {
    padding: '18px 20px 20px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  meta: {
    fontSize: '12px',
    color: '#64748B',
    marginBottom: '6px',
  },
  title: {
    margin: '0 0 6px',
    fontSize: '18px',
    fontWeight: 700,
    color: '#0F172A',
    textAlign: 'center',
  },
  description: {
    margin: '0 0 18px',
    fontSize: '13px',
    color: '#64748B',
    textAlign: 'center',
    flex: 1,
    lineHeight: 1.5,
  },
  actionsRow: {
    display: 'flex',
    gap: '10px',
  },
  bookBtn: {
    flex: 1,
    padding: '11px 14px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  messageBtn: {
    flex: 1,
    padding: '11px 14px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    color: '#0F172A',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  modalBackdrop: {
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
  modalTitle: {
    margin: '0 0 14px',
    fontSize: '20px',
    fontWeight: 700,
    color: '#0F172A',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  modalLabel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '13px',
    fontWeight: 700,
    color: '#334155',
  },
  modalInput: {
    height: '42px',
    padding: '0 12px',
    borderRadius: '10px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FAF9F6',
    fontSize: '14px',
    color: '#0F172A',
  },
  modalTextarea: {
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FAF9F6',
    fontSize: '14px',
    color: '#0F172A',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '6px',
  },
  cancelBtn: {
    padding: '10px 18px',
    borderRadius: '999px',
    border: '1px solid #ECEAE4',
    backgroundColor: '#FFFFFF',
    color: '#475569',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  confirmBtn: {
    padding: '10px 20px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
  },
};

export default MarketplaceCatalogPage;