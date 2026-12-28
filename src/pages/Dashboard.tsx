import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  pricingType?: 'FIXED' | 'STARTING' | 'QUOTE';
  condition?: 'NEW' | 'USED';
}

interface BookingRequest {
  id: string;
  listingId: string;
  requesterId: string;
  providerId: string;
  preferredDate?: string;
  message?: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
}

const Dashboard: React.FC = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [listingsResult, bookingsResult] = await Promise.allSettled([
          api.get('/api/listings/mine'),
          api.get('/api/bookings'),
        ]);

        if (listingsResult.status === 'fulfilled') {
          const data = listingsResult.value.data;
          setListings(Array.isArray(data) ? data : data?.content || []);
        } else if (axios.isAxiosError(listingsResult.reason)) {
          setError(
            listingsResult.reason.response?.data?.message ||
              'Unable to load listings.'
          );
        } else {
          setError('Unable to load listings.');
        }

        if (bookingsResult.status === 'fulfilled') {
          const data = bookingsResult.value.data;
          setBookings(Array.isArray(data) ? data : data?.content || []);
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await api.delete(`/api/listings/${id}`);
      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch {
      alert('Failed to delete listing.');
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const payload = {
        ...editing,
        location: editing.location || editing.district || '',
      };
      const res = await api.put(`/api/listings/${editing.id}`, payload);
      const updated = res.data || payload;
      setListings((prev) =>
        prev.map((item) =>
          item.id === editing.id ? { ...item, ...updated } : item
        )
      );
      setEditing(null);
    } catch {
      alert('Failed to update listing.');
    }
  };

  const handleBookingStatus = async (
    id: string,
    status: 'ACCEPTED' | 'DECLINED'
  ) => {
    try {
      await api.patch(`/api/bookings/${id}/status`, { status });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(
          err.response?.data?.message ||
            'Failed to update booking status. (Only the provider can respond.)'
        );
      } else {
        alert('Failed to update booking status.');
      }
    }
  };

  const getListingTitle = (listingId: string) => {
    const found = listings.find((l) => l.id === listingId);
    return found ? found.title : `${listingId.slice(0, 8)}...`;
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>My Listings</h2>
      <Link to="/create-listing" style={styles.addBtn}>
        Add Listing
      </Link>

      {error && <div style={styles.error}>{error}</div>}
      {loading && <p>Loading...</p>}

      {/* Listings Data Table */}
      <table style={styles.table}>
        <thead>
          <tr style={styles.theadRow}>
            <th style={styles.th}>ID</th>
            <th style={styles.th}>Title</th>
            <th style={styles.th}>Type</th>
            <th style={styles.th}>Category</th>
            <th style={styles.th}>Price (LKR)</th>
            <th style={styles.th}>Location / District</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {listings.length === 0 ? (
            <tr>
              <td colSpan={7} style={styles.emptyTd}>
                No listings found.
              </td>
            </tr>
          ) : (
            listings.map((item, index) => (
              <tr key={item.id}>
                <td style={styles.td}>{index + 1}</td>
                <td style={styles.td}>{item.title}</td>
                <td style={styles.td}>{item.type}</td>
                <td style={styles.td}>{item.category}</td>
                <td style={styles.td}>
                  {item.price != null ? Number(item.price).toLocaleString() : '-'}
                </td>
                <td style={styles.td}>{item.location || item.district || '-'}</td>
                <td style={styles.td}>
                  <button
                    onClick={() => setEditing(item)}
                    style={styles.updateBtn}
                  >
                    Update
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={styles.deleteBtn}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Booking Requests Data Table */}
      <h2 style={{ ...styles.heading, marginTop: '40px' }}>Booking Requests</h2>
      <table style={styles.table}>
        <thead>
          <tr style={styles.theadRow}>
            <th style={styles.th}>Listing</th>
            <th style={styles.th}>Preferred Date</th>
            <th style={styles.th}>Message</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={5} style={styles.emptyTd}>
                No booking requests found.
              </td>
            </tr>
          ) : (
            bookings.map((b) => (
              <tr key={b.id}>
                <td style={styles.td} title={b.listingId}>
                  {getListingTitle(b.listingId)}
                </td>
                <td style={styles.td}>{b.preferredDate || '-'}</td>
                <td style={styles.td}>{b.message || '-'}</td>
                <td style={styles.td}>{b.status}</td>
                <td style={styles.td}>
                  {b.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleBookingStatus(b.id, 'ACCEPTED')}
                        style={styles.updateBtn}
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleBookingStatus(b.id, 'DECLINED')}
                        style={styles.deleteBtn}
                      >
                        Decline
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Simple Update Listing Form Card */}
      {editing && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modalCard}>
            <h3 style={{ margin: '0 0 16px', textAlign: 'center' }}>
              Update Listing
            </h3>
            <form onSubmit={handleUpdateSubmit}>
              <div style={styles.group}>
                <label style={styles.label}>Title:</label>
                <input
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.group}>
                <label style={styles.label}>Category:</label>
                <input
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.group}>
                <label style={styles.label}>Price (LKR):</label>
                <input
                  type="number"
                  value={editing.price}
                  onChange={(e) =>
                    setEditing({ ...editing, price: Number(e.target.value) })
                  }
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.group}>
                <label style={styles.label}>Location / District:</label>
                <input
                  value={editing.location || editing.district || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, location: e.target.value })
                  }
                  required
                  style={styles.input}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="submit" style={styles.submitBtn}>
                  Submit
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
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
  heading: { textAlign: 'center', marginBottom: '16px', color: '#212529' },
  addBtn: {
    display: 'inline-block',
    backgroundColor: '#0D6EFD',
    color: '#FFFFFF',
    padding: '8px 14px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 500,
    marginBottom: '14px',
  },
  error: {
    backgroundColor: '#FFF3CD',
    color: '#664D03',
    padding: '10px 14px',
    borderRadius: '4px',
    fontSize: '13px',
    marginBottom: '14px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#FFFFFF',
  },
  theadRow: { backgroundColor: '#F8F9FA' },
  th: {
    border: '1px solid #DEE2E6',
    padding: '10px 12px',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: 700,
  },
  td: {
    border: '1px solid #DEE2E6',
    padding: '10px 12px',
    fontSize: '14px',
  },
  emptyTd: {
    border: '1px solid #DEE2E6',
    padding: '18px',
    textAlign: 'center',
    color: '#6C757D',
  },
  updateBtn: {
    backgroundColor: '#0DCAF0',
    color: '#000000',
    border: 'none',
    borderRadius: '4px',
    padding: '5px 10px',
    marginRight: '8px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  deleteBtn: {
    backgroundColor: '#DC3545',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '5px 10px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  modalBackdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
  },
  modalCard: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#FFFFFF',
    borderRadius: '6px',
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
  },
  submitBtn: {
    backgroundColor: '#198754',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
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

export default Dashboard;