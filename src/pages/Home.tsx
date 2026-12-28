import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

interface Listing {
  id: string;
  title: string;
  type: 'SERVICE' | 'PRODUCT';
  category: string;
  price: number;
  location?: string;
  district?: string;
  description?: string;
  pricingType?: string;
  condition?: string;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messagingId, setMessagingId] = useState<string | null>(null);

  // Booking Modal States
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get('/api/listings');
        const data = res.data;
        setListings(Array.isArray(data) ? data : data?.content || []);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || 'Failed to load listings.');
        } else {
          setError('Failed to load listings.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const handleMessageSeller = async (listingId: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    setError('');
    setMessagingId(listingId);
    try {
      const res = await api.post('/api/conversations', { listingId });
      navigate('/messages', { state: { conversationId: res.data?.id } });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Unable to start conversation. (You cannot message your own listing.)';
        setError(msg);
      } else {
        setError('Unable to start conversation.');
      }
    } finally {
      setMessagingId(null);
    }
  };

  const openBookingModal = (listing: Listing) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setSelectedListing(listing);
    setPreferredDate(today);
    setMessage('');
    setBookingError('');
    setBookingSuccess('');
  };

  const handleBookSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedListing) return;

    setBookingError('');
    setBookingSuccess('');
    setSubmitting(true);

    try {
      await api.post('/api/bookings', {
        listingId: selectedListing.id,
        preferredDate: preferredDate || null,
        message: message.trim() || null,
      });

      setBookingSuccess('Booking request sent successfully!');
      setTimeout(() => {
        setSelectedListing(null);
        setBookingSuccess('');
      }, 1500);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setBookingError(
          err.response?.data?.message ||
            'Failed to send booking request. (You cannot book your own listing.)'
        );
      } else {
        setBookingError('An unexpected error occurred.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>ServiceX Marketplace</h1>
      <p style={styles.subtitle}>Browse available services and products</p>

      {error && <div style={styles.errorBox}>{error}</div>}
      {loading && <p style={{ textAlign: 'center' }}>Loading listings...</p>}

      {!loading && listings.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#6C757D' }}>
          No listings available right now.
        </p>
      ) : (
        <div style={styles.grid}>
          {listings.map((item) => (
            <div key={item.id} style={styles.card}>
              <div style={styles.badge}>{item.type}</div>
              <h3 style={styles.cardTitle}>{item.title}</h3>
              <p style={styles.meta}>
                <strong>Category:</strong> {item.category}
              </p>
              <p style={styles.meta}>
                <strong>Location:</strong> {item.location || item.district || '-'}
              </p>
              {item.description && (
                <p style={styles.desc}>{item.description}</p>
              )}
              <div style={styles.cardFooter}>
                <span style={styles.price}>
                  LKR {item.price != null ? Number(item.price).toLocaleString() : '-'}
                </span>
                <div style={styles.cardActions}>
                  <button
                    type="button"
                    disabled={messagingId === item.id}
                    onClick={() => handleMessageSeller(item.id)}
                    style={{
                      ...styles.messageBtn,
                      opacity: messagingId === item.id ? 0.65 : 1,
                    }}
                  >
                    {messagingId === item.id ? 'Opening...' : 'Message'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openBookingModal(item)}
                    style={styles.bookBtn}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {selectedListing && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modalCard}>
            <h3 style={{ margin: '0 0 8px' }}>Book: {selectedListing.title}</h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748B' }}>
              LKR {Number(selectedListing.price).toLocaleString()} •{' '}
              {selectedListing.location || selectedListing.district || '-'}
            </p>

            {bookingError && <div style={styles.errorBox}>{bookingError}</div>}
            {bookingSuccess && (
              <div style={styles.successBox}>{bookingSuccess}</div>
            )}

            <form onSubmit={handleBookSubmit}>
              <div style={styles.group}>
                <label style={styles.label}>Preferred Date:</label>
                <input
                  type="date"
                  min={today}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.group}>
                <label style={styles.label}>Message (optional):</label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  placeholder="Write any details or questions for the seller..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button
                  type="submit"
                  disabled={submitting}
                  style={styles.submitBtn}
                >
                  {submitting ? 'Sending...' : 'Send Booking Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  style={styles.cancelBtn}
                >
                  Cancel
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
  container: { maxWidth: '1100px', margin: '30px auto', padding: '0 20px' },
  heading: { textAlign: 'center', margin: '0 0 6px', color: '#1E293B' },
  subtitle: {
    textAlign: 'center',
    margin: '0 0 28px',
    color: '#64748B',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    fontSize: '11px',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: '12px',
    marginBottom: '10px',
  },
  cardTitle: { margin: '0 0 8px', fontSize: '18px', color: '#0F172A' },
  meta: { margin: '2px 0', fontSize: '13px', color: '#475569' },
  desc: {
    margin: '10px 0',
    fontSize: '13px',
    color: '#64748B',
    flex: 1,
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    marginTop: '14px',
    paddingTop: '12px',
    borderTop: '1px solid #F1F5F9',
    flexWrap: 'wrap',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
  },
  price: { fontSize: '16px', fontWeight: 700, color: '#0F172A' },
  messageBtn: {
    backgroundColor: '#E0F2FE',
    color: '#0284C7',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 12px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  bookBtn: {
    backgroundColor: '#0D6EFD',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 14px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    padding: '10px 14px',
    borderRadius: '6px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  successBox: {
    backgroundColor: '#ECFDF5',
    color: '#047857',
    border: '1px solid #A7F3D0',
    padding: '10px 14px',
    borderRadius: '6px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  modalBackdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    zIndex: 1000,
  },
  modalCard: {
    width: '100%',
    maxWidth: '440px',
    backgroundColor: '#FFFFFF',
    borderRadius: '8px',
    padding: '24px',
    border: '1px solid #DEE2E6',
  },
  group: { marginBottom: '12px' },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontSize: '14px',
    fontWeight: 600,
  },
  input: {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '4px',
    border: '1px solid #CED4DA',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  submitBtn: {
    backgroundColor: '#198754',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  cancelBtn: {
    backgroundColor: '#DC3545',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
  },
};

export default Home;