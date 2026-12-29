import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getListingImage } from '../utils/listingImages';

interface ListingItem {
  id: number | string;
  ownerId?: number | string;
  title: string;
  type: 'SERVICE' | 'PRODUCT';
  category: string;
  price?: number | null;
  location?: string;
  district?: string;
  description?: string;
  pricingType?: 'FIXED' | 'STARTING' | 'QUOTE';
  condition?: 'NEW' | 'USED';
  status?: 'ACTIVE' | 'PAUSED' | 'REMOVED' | string;
  imageUrl?: string;
  imageUrls?: string[];
}

interface BookingRequestItem {
  id: number | string;
  listingTitle?: string;
  preferredDate?: string;
  message?: string;
  status?: string;
}

const UPDATE_DELAY_MS = 450;
const DELETE_DELAY_MS = 450;

const waitMs = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const closeTimerRef = useRef<number | null>(null);
  const deleteTimerRef = useRef<number | null>(null);

  const [listings, setListings] = useState<ListingItem[]>([]);
  const [bookings, setBookings] = useState<BookingRequestItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [notice, setNotice] = useState<string>('');
  const [modalError, setModalError] = useState<string>('');

  const [displayMode, setDisplayMode] = useState<'cards' | 'table'>('cards');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'SERVICE' | 'PRODUCT'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [editingListing, setEditingListing] = useState<ListingItem | null>(null);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const [deletingListing, setDeletingListing] = useState<ListingItem | null>(null);
  const [deleteState, setDeleteState] = useState<'idle' | 'deleting' | 'deleted'>('idle');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listingsRes, bookingsRes] = await Promise.allSettled([
        api.get('/api/listings/mine'),
        api.get('/api/bookings/incoming'),
      ]);

      if (listingsRes.status === 'fulfilled') {
        const raw = listingsRes.value.data;
        const list: ListingItem[] = Array.isArray(raw) ? raw : raw?.content || [];
        setListings(list.filter((item) => item.status !== 'REMOVED'));
      } else {
        const fallbackRes = await api.get('/api/listings');
        const raw = fallbackRes.data;
        const list: ListingItem[] = Array.isArray(raw) ? raw : raw?.content || [];
        setListings(list.filter((item) => item.status !== 'REMOVED'));
      }

      if (bookingsRes.status === 'fulfilled') {
        const rawBookings = bookingsRes.value.data;
        setBookings(Array.isArray(rawBookings) ? rawBookings : rawBookings?.content || []);
      } else {
        setBookings([]);
      }
    } catch {
      setError('Unable to load dashboard data right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (deleteTimerRef.current !== null) window.clearTimeout(deleteTimerRef.current);
    };
  }, []);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (typeFilter !== 'ALL' && item.type !== typeFilter) return false;
      if (!q) return true;
      const loc = (item.location || item.district || '').toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        loc.includes(q)
      );
    });
  }, [listings, typeFilter, searchQuery]);

  const stats = useMemo(() => {
    const servicesCount = listings.filter((l) => l.type === 'SERVICE').length;
    const productsCount = listings.filter((l) => l.type === 'PRODUCT').length;
    const pendingBookings = bookings.filter(
      (b) => (b.status || 'PENDING').toUpperCase() === 'PENDING'
    ).length;
    return {
      total: listings.length,
      servicesCount,
      productsCount,
      pendingBookings,
    };
  }, [listings, bookings]);

  const openDeleteModal = (item: ListingItem) => {
    if (deleteTimerRef.current !== null) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    setModalError('');
    setDeleteState('idle');
    setDeletingListing(item);
  };

  const closeDeleteModal = () => {
    if (deleteState === 'deleting') return;
    if (deleteTimerRef.current !== null) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    setModalError('');
    setDeletingListing(null);
    setDeleteState('idle');
  };

  const handleConfirmDelete = async () => {
    if (!deletingListing || deleteState === 'deleting') return;
    const targetId = deletingListing.id;

    setDeleteState('deleting');
    setError('');
    setModalError('');
    setNotice('');

    try {
      await Promise.all([
        api.delete(`/api/listings/${targetId}`),
        waitMs(DELETE_DELAY_MS),
      ]);

      setListings((prev) => prev.filter((item) => item.id !== targetId));
      setDeleteState('deleted');
      setNotice('Listing removed.');

      deleteTimerRef.current = window.setTimeout(() => {
        setDeletingListing(null);
        setDeleteState('idle');
        setModalError('');
        deleteTimerRef.current = null;
      }, 750);
    } catch (err) {
      setDeleteState('idle');
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 404) {
          setListings((prev) => prev.filter((item) => item.id !== targetId));
          setDeletingListing(null);
          setModalError('');
          setNotice('Listing was already missing on the server, so it was removed from your view.');
          return;
        }
        const backendMsg =
          (err.response?.data as { message?: string } | undefined)?.message ||
          err.message ||
          'Failed to delete listing.';
        const formatted = status ? `(${status}) ${backendMsg}` : backendMsg;
        setModalError(formatted);
        setError(formatted);
      } else {
        setModalError('Unable to delete listing.');
        setError('Unable to delete listing.');
      }
    }
  };

  const openEditModal = (item: ListingItem) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setModalError('');
    setSaveState('idle');
    setEditingListing({
      ...item,
      condition: item.type === 'PRODUCT' ? item.condition || 'NEW' : undefined,
      pricingType: item.type === 'SERVICE' ? item.pricingType || 'FIXED' : undefined,
    });
  };

  const closeEditModal = () => {
    if (saveState === 'saving') return;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setModalError('');
    setEditingListing(null);
    setSaveState('idle');
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingListing || saveState === 'saving') return;

    const targetId = editingListing.id;
    const isProduct = editingListing.type === 'PRODUCT';
    const isQuoteService = !isProduct && editingListing.pricingType === 'QUOTE';

    if (!isQuoteService && (!editingListing.price || Number(editingListing.price) <= 0)) {
      setModalError('Please enter a valid price greater than 0.');
      return;
    }

    setSavingEdit(true);
    setSaveState('saving');
    setError('');
    setModalError('');
    setNotice('');

    try {
      const existingImages =
        editingListing.imageUrls && editingListing.imageUrls.length > 0
          ? editingListing.imageUrls.slice(0, 5)
          : editingListing.imageUrl
            ? [editingListing.imageUrl]
            : [];

      const payload: Record<string, unknown> = {
        title: editingListing.title.trim(),
        type: editingListing.type,
        category: editingListing.category.trim(),
        price: isQuoteService ? null : Number(editingListing.price),
        location: (editingListing.location || editingListing.district || '').trim(),
        description: (editingListing.description || '').trim(),
        imageUrls: existingImages,
        ...(isProduct
          ? { condition: editingListing.condition || 'NEW', pricingType: null }
          : { pricingType: editingListing.pricingType || 'FIXED', condition: null }),
      };

      const [res] = await Promise.all([
        api.put(`/api/listings/${targetId}`, payload),
        waitMs(UPDATE_DELAY_MS),
      ]);

      const updated: ListingItem = res.data?.id
        ? { ...editingListing, ...res.data }
        : {
            ...editingListing,
            ...payload,
            price: isQuoteService ? null : Number(editingListing.price),
          };

      setListings((prev) =>
        prev.map((item) => (item.id === targetId ? updated : item))
      );
      setSaveState('saved');
      setNotice('Listing updated.');

      closeTimerRef.current = window.setTimeout(() => {
        setEditingListing(null);
        setSaveState('idle');
        setModalError('');
        closeTimerRef.current = null;
      }, 900);
    } catch (err) {
      setSaveState('idle');
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;

        if (status === 404) {
          setListings((prev) => prev.filter((item) => item.id !== targetId));
          setEditingListing(null);
          setModalError('');
          setNotice('This listing no longer exists on the server, so your list was refreshed.');
          loadDashboardData();
          return;
        }

        const backendMsg =
          (err.response?.data as { message?: string } | undefined)?.message ||
          err.message ||
          'Failed to update listing.';
        const formatted = status ? `(${status}) ${backendMsg}` : backendMsg;
        setModalError(formatted);
        setError(formatted);
      } else {
        setModalError('Unable to update listing.');
        setError('Unable to update listing.');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleBookingStatus = async (id: number | string, status: 'ACCEPTED' | 'DECLINED') => {
    setError('');
    try {
      await api.patch(`/api/bookings/${id}/status`, { status });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
    } catch {
      setError('Could not update booking status.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatListingPrice = (item: ListingItem) => {
    if (item.type === 'SERVICE' && item.pricingType === 'QUOTE') {
      return 'Quote';
    }
    return `Rs. ${Number(item.price || 0).toLocaleString()}`;
  };

  const hoverStyleTag = (
    <style>{`
      .servicex-hover-box {
        transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
      }
      .servicex-hover-box:hover {
        transform: translateY(-4px);
        border-color: #F26419;
        box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
      }
      .servicex-hover-box img {
        transition: transform 240ms ease;
      }
      .servicex-hover-box:hover img {
        transform: scale(1.04);
      }
      @keyframes servicex-spin {
        to { transform: rotate(360deg); }
      }
      .servicex-spinner {
        width: 15px;
        height: 15px;
        border: 2px solid rgba(255, 255, 255, 0.35);
        border-top-color: #FFFFFF;
        border-radius: 999px;
        animation: servicex-spin 700ms linear infinite;
        display: inline-block;
      }
    `}</style>
  );

  return (
    <div style={styles.page}>
      {hoverStyleTag}

      <header style={styles.topBar}>
        <div style={styles.topBarInner}>
          <Link to="/dashboard" style={styles.brand}>
            <span style={styles.brandBadge}>✦</span>
            <span style={styles.brandText}>ServiceX Marketplace</span>
          </Link>

          <nav style={styles.navLinks}>
            <Link to="/dashboard" style={styles.navLinkActive}>Dashboard</Link>
            <Link to="/create-listing" style={styles.navLink}>Add Listing</Link>
            <Link to="/services" style={styles.navLink}>Services</Link>
            <Link to="/products" style={styles.navLink}>Products</Link>
            <Link to="/bookings" style={styles.navLink}>Bookings</Link>
            <Link to="/messages" style={styles.navLink}>Messages</Link>
            <Link to="/profile" style={styles.navLink}>Profile</Link>
          </nav>

          <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      <main style={styles.container}>
        <section style={styles.heroBanner}>
          <div>
            <p style={styles.eyebrow}>PROVIDER WORKSPACE</p>
            <h1 style={styles.heroTitle}>My Listings &amp; Bookings</h1>
            <p style={styles.heroSubtitle}>
              Manage your published services, showcase creative offerings, and respond to client requests.
            </p>
          </div>
          <Link to="/create-listing" style={styles.primaryCta}>
            + Add Listing
          </Link>
        </section>

        <section style={styles.statsGrid}>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Active Listings</span>
            <strong style={styles.statValue}>{stats.total}</strong>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Services</span>
            <strong style={styles.statValue}>{stats.servicesCount}</strong>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Products</span>
            <strong style={styles.statValue}>{stats.productsCount}</strong>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Pending Bookings</span>
            <strong style={styles.statValue}>{stats.pendingBookings}</strong>
          </div>
        </section>

        {error && <div style={styles.errorBanner}>{error}</div>}
        {notice && <div style={styles.noticeBanner}>{notice}</div>}

        <section style={styles.sectionCard}>
          <div style={styles.sectionToolbar}>
            <div>
              <h2 style={styles.sectionTitle}>My Listings</h2>
              <p style={styles.sectionHint}>
                Switch between portfolio showcase cards and a compact management table.
              </p>
            </div>

            <div style={styles.controlsRow}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, category, city..."
                style={styles.searchInput}
              />

              <div style={styles.segmented}>
                {(['ALL', 'SERVICE', 'PRODUCT'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTypeFilter(tab)}
                    style={{
                      ...styles.segBtn,
                      ...(typeFilter === tab ? styles.segBtnActive : {}),
                    }}
                  >
                    {tab === 'ALL' ? 'All' : tab === 'SERVICE' ? 'Services' : 'Products'}
                  </button>
                ))}
              </div>

              <div style={styles.segmented}>
                <button
                  type="button"
                  onClick={() => setDisplayMode('cards')}
                  style={{
                    ...styles.segBtn,
                    ...(displayMode === 'cards' ? styles.segBtnActive : {}),
                  }}
                >
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayMode('table')}
                  style={{
                    ...styles.segBtn,
                    ...(displayMode === 'table' ? styles.segBtnActive : {}),
                  }}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <p style={styles.mutedCenter}>Loading your listings...</p>
          ) : filteredListings.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={{ margin: '0 0 12px' }}>No listings match your current filter.</p>
              <Link to="/create-listing" style={styles.primaryCtaSmall}>
                Create your first listing
              </Link>
            </div>
          ) : displayMode === 'cards' ? (
            <div style={styles.cardsGrid}>
              {filteredListings.map((item) => {
                const imgSrc = getListingImage(
                  item.category,
                  item.imageUrl || item.imageUrls?.[0],
                  item.type,
                  item.title
                );
                const loc = item.location || item.district || 'Sri Lanka';
                return (
                  <article key={item.id} className="servicex-hover-box" style={styles.listingCard}>
                    <div style={styles.cardMedia}>
                      <img src={imgSrc} alt={item.title} style={styles.cardImg} />
                      <span style={styles.typePill}>{item.type}</span>
                      <span style={styles.pricePill}>{formatListingPrice(item)}</span>
                    </div>
                    <div style={styles.cardBody}>
                      <div style={styles.cardMeta}>
                        #{item.id} • {item.category} • {loc}
                      </div>
                      <h3 style={styles.cardTitle}>{item.title}</h3>
                      <p style={styles.cardDesc}>
                        {item.description || 'Professional listing ready for client inquiries.'}
                      </p>

                      <div style={styles.cardActions}>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          style={styles.updateBtn}
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteModal(item)}
                          style={styles.deleteBtn}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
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
                  {filteredListings.map((item) => (
                    <tr key={item.id} style={styles.tr}>
                      <td style={styles.td}>{item.id}</td>
                      <td style={{ ...styles.td, fontWeight: 600 }}>{item.title}</td>
                      <td style={styles.td}>
                        <span style={styles.tableBadge}>{item.type}</span>
                      </td>
                      <td style={styles.td}>{item.category}</td>
                      <td style={styles.td}>
                        {item.type === 'SERVICE' && item.pricingType === 'QUOTE'
                          ? 'Quote'
                          : Number(item.price || 0).toLocaleString()}
                      </td>
                      <td style={styles.td}>{item.location || item.district || '—'}</td>
                      <td style={styles.td}>
                        <div style={styles.rowActions}>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            style={styles.updateBtnSm}
                          >
                            Update
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(item)}
                            style={styles.deleteBtnSm}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section style={styles.sectionCard}>
          <div style={styles.sectionToolbar}>
            <div>
              <h2 style={styles.sectionTitle}>Booking Requests</h2>
              <p style={styles.sectionHint}>
                Incoming inquiries from customers interested in your services.
              </p>
            </div>
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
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
                    <td colSpan={5} style={styles.emptyCell}>
                      No booking requests found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} style={styles.tr}>
                      <td style={styles.td}>{b.listingTitle || 'Listing'}</td>
                      <td style={styles.td}>{b.preferredDate || '—'}</td>
                      <td style={styles.td}>{b.message || '—'}</td>
                      <td style={styles.td}>
                        <span style={styles.statusChip}>{b.status || 'PENDING'}</span>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.rowActions}>
                          <button
                            type="button"
                            onClick={() => handleBookingStatus(b.id, 'ACCEPTED')}
                            style={styles.acceptBtn}
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBookingStatus(b.id, 'DECLINED')}
                            style={styles.deleteBtnSm}
                          >
                            Decline
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {deletingListing && (
        <div style={styles.modalBackdrop} onClick={closeDeleteModal}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Delete Listing</h3>
            <p style={styles.deleteCopy}>
              Are you sure you want to delete <strong>{deletingListing.title}</strong> (#
              {deletingListing.id})? This action cannot be undone.
            </p>
            {modalError && <div style={styles.errorBanner}>{modalError}</div>}
            <div style={styles.modalActions}>
              <button
                type="button"
                disabled={deleteState === 'deleting'}
                onClick={closeDeleteModal}
                style={styles.cancelBtn}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteState === 'deleting' || deleteState === 'deleted'}
                onClick={handleConfirmDelete}
                style={{
                  ...styles.confirmDeleteBtn,
                  ...(deleteState === 'deleted' ? styles.savedBtn : {}),
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                {deleteState === 'deleting' && (
                  <span className="servicex-spinner" aria-hidden="true" />
                )}
                {deleteState === 'deleted' && <span aria-hidden="true">✓</span>}
                {deleteState === 'deleting'
                  ? 'Deleting...'
                  : deleteState === 'deleted'
                    ? 'Deleted'
                    : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingListing && (
        <div style={styles.modalBackdrop} onClick={closeEditModal}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Update Listing #{editingListing.id}</h3>
            <form onSubmit={handleSaveEdit} style={styles.modalForm}>
              <label style={styles.modalLabel}>
                Title
                <input
                  type="text"
                  required
                  value={editingListing.title}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, title: e.target.value })
                  }
                  style={styles.modalInput}
                />
              </label>
              <div style={styles.modalRow}>
                <label style={styles.modalLabel}>
                  Category
                  <input
                    type="text"
                    required
                    value={editingListing.category}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, category: e.target.value })
                    }
                    style={styles.modalInput}
                  />
                </label>
                <label style={styles.modalLabel}>
                  Price (LKR)
                  <input
                    type="number"
                    min={1}
                    required={
                      !(
                        editingListing.type === 'SERVICE' &&
                        editingListing.pricingType === 'QUOTE'
                      )
                    }
                    disabled={
                      editingListing.type === 'SERVICE' &&
                      editingListing.pricingType === 'QUOTE'
                    }
                    value={
                      editingListing.type === 'SERVICE' &&
                      editingListing.pricingType === 'QUOTE'
                        ? ''
                        : editingListing.price ?? ''
                    }
                    placeholder={
                      editingListing.type === 'SERVICE' &&
                      editingListing.pricingType === 'QUOTE'
                        ? 'Quote (no price)'
                        : '0'
                    }
                    onChange={(e) =>
                      setEditingListing({
                        ...editingListing,
                        price: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    style={styles.modalInput}
                  />
                </label>
              </div>
              <div style={styles.modalRow}>
                <label style={styles.modalLabel}>
                  Location / District
                  <input
                    type="text"
                    required
                    value={editingListing.location || editingListing.district || ''}
                    onChange={(e) =>
                      setEditingListing({ ...editingListing, location: e.target.value })
                    }
                    style={styles.modalInput}
                  />
                </label>
                {editingListing.type === 'PRODUCT' ? (
                  <label style={styles.modalLabel}>
                    Condition
                    <select
                      value={editingListing.condition || 'NEW'}
                      onChange={(e) =>
                        setEditingListing({
                          ...editingListing,
                          condition: e.target.value as 'NEW' | 'USED',
                        })
                      }
                      style={styles.modalInput}
                    >
                      <option value="NEW">NEW</option>
                      <option value="USED">USED</option>
                    </select>
                  </label>
                ) : (
                  <label style={styles.modalLabel}>
                    Pricing Type
                    <select
                      value={editingListing.pricingType || 'FIXED'}
                      onChange={(e) => {
                        const nextPricing = e.target.value as 'FIXED' | 'STARTING' | 'QUOTE';
                        setEditingListing({
                          ...editingListing,
                          pricingType: nextPricing,
                          price: nextPricing === 'QUOTE' ? null : editingListing.price,
                        });
                      }}
                      style={styles.modalInput}
                    >
                      <option value="FIXED">FIXED</option>
                      <option value="STARTING">STARTING</option>
                      <option value="QUOTE">QUOTE</option>
                    </select>
                  </label>
                )}
              </div>
              <label style={styles.modalLabel}>
                Description
                <textarea
                  rows={3}
                  value={editingListing.description || ''}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, description: e.target.value })
                  }
                  style={styles.modalTextarea}
                />
              </label>
              {modalError && <div style={styles.errorBanner}>{modalError}</div>}
              <div style={styles.modalActions}>
                <button
                  type="button"
                  disabled={saveState === 'saving'}
                  onClick={closeEditModal}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || saveState === 'saved'}
                  style={{
                    ...styles.primaryCtaSmall,
                    ...(saveState === 'saved' ? styles.savedBtn : {}),
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  {saveState === 'saving' && (
                    <span className="servicex-spinner" aria-hidden="true" />
                  )}
                  {saveState === 'saved' && <span aria-hidden="true">✓</span>}
                  {saveState === 'saving'
                    ? 'Saving...'
                    : saveState === 'saved'
                      ? 'Updated'
                      : 'Save Changes'}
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
  page: { minHeight: '100vh', backgroundColor: '#FAF9F6', color: '#0F172A', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
  topBar: { backgroundColor: '#FFFFFF', borderBottom: '1px solid #ECEAE4', position: 'sticky', top: 0, zIndex: 20 },
  topBarInner: { maxWidth: '1240px', margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  brand: { display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#0F172A', fontWeight: 700, fontSize: '18px' },
  brandBadge: { width: '32px', height: '32px', borderRadius: '999px', backgroundColor: '#F26419', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: '14px' },
  brandText: { letterSpacing: '-0.02em' },
  navLinks: { display: 'flex', alignItems: 'center', gap: '20px', fontSize: '14px', flexWrap: 'wrap' },
  navLink: { textDecoration: 'none', color: '#475569', fontWeight: 500 },
  navLinkActive: { textDecoration: 'none', color: '#F26419', fontWeight: 700 },
  logoutBtn: { border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', padding: '8px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
  container: { maxWidth: '1240px', margin: '0 auto', padding: '32px 24px 72px', display: 'flex', flexDirection: 'column', gap: '24px' },
  heroBanner: { backgroundColor: '#FFFFFF', border: '1px solid #ECEAE4', borderRadius: '20px', padding: '28px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap', boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)' },
  eyebrow: { margin: '0 0 6px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', color: '#F26419' },
  heroTitle: { margin: 0, fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '34px', color: '#0F172A' },
  heroSubtitle: { margin: '6px 0 0', fontSize: '14px', color: '#64748B' },
  primaryCta: { textDecoration: 'none', backgroundColor: '#F26419', color: '#FFFFFF', padding: '12px 22px', borderRadius: '999px', fontWeight: 700, fontSize: '14px', boxShadow: '0 6px 16px rgba(242, 100, 25, 0.25)' },
  primaryCtaSmall: { textDecoration: 'none', border: 'none', backgroundColor: '#F26419', color: '#FFFFFF', padding: '10px 18px', borderRadius: '999px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' },
  confirmDeleteBtn: { border: 'none', backgroundColor: '#DC2626', color: '#FFFFFF', padding: '10px 18px', borderRadius: '999px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' },
  savedBtn: { backgroundColor: '#059669' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' },
  statCard: { backgroundColor: '#FFFFFF', border: '1px solid #ECEAE4', borderRadius: '16px', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '6px' },
  statLabel: { fontSize: '12px', color: '#64748B', fontWeight: 600 },
  statValue: { fontSize: '26px', color: '#0F172A', fontWeight: 800 },
  errorBanner: { backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '12px', padding: '12px 16px', fontSize: '13px' },
  noticeBanner: { backgroundColor: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0', borderRadius: '12px', padding: '12px 16px', fontSize: '13px' },
  sectionCard: { backgroundColor: '#FFFFFF', border: '1px solid #ECEAE4', borderRadius: '20px', padding: '24px', boxShadow: '0 6px 20px rgba(15, 23, 42, 0.03)' },
  sectionToolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' },
  sectionTitle: { margin: 0, fontSize: '22px', fontWeight: 700, color: '#0F172A' },
  sectionHint: { margin: '4px 0 0', fontSize: '13px', color: '#64748B' },
  controlsRow: { display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' },
  searchInput: { height: '38px', padding: '0 14px', borderRadius: '999px', border: '1px solid #ECEAE4', backgroundColor: '#FAF9F6', fontSize: '13px', color: '#0F172A', minWidth: '210px' },
  segmented: { display: 'inline-flex', backgroundColor: '#FAF9F6', border: '1px solid #ECEAE4', borderRadius: '999px', padding: '3px' },
  segBtn: { border: 'none', backgroundColor: 'transparent', color: '#475569', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  segBtnActive: { backgroundColor: '#F26419', color: '#FFFFFF' },
  cardsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' },
  listingCard: { backgroundColor: '#FAF9F6', border: '1px solid #ECEAE4', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  cardMedia: { position: 'relative', height: '168px', backgroundColor: '#EAE7DE', overflow: 'hidden' },
  cardImg: { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
  typePill: { position: 'absolute', top: '10px', left: '10px', backgroundColor: '#0F172A', color: '#FFFFFF', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '999px' },
  pricePill: { position: 'absolute', top: '10px', right: '10px', backgroundColor: '#F26419', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, padding: '5px 12px', borderRadius: '999px' },
  cardBody: { padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 },
  cardMeta: { fontSize: '12px', color: '#64748B', marginBottom: '4px' },
  cardTitle: { margin: '0 0 6px', fontSize: '17px', fontWeight: 700, color: '#0F172A' },
  cardDesc: { margin: '0 0 14px', fontSize: '13px', color: '#64748B', flex: 1, lineHeight: 1.45 },
  cardActions: { display: 'flex', gap: '8px' },
  updateBtn: { flex: 1, border: '1px solid #FDBA74', backgroundColor: '#FFF7ED', color: '#C2410C', padding: '8px 12px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' },
  deleteBtn: { flex: 1, border: '1px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626', padding: '8px 12px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' },
  tableWrap: { overflowX: 'auto', border: '1px solid #ECEAE4', borderRadius: '14px' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: { textAlign: 'left', padding: '12px 16px', backgroundColor: '#FFF7ED', color: '#0F172A', fontWeight: 700, borderBottom: '1px solid #ECEAE4' },
  tr: { borderBottom: '1px solid #F1EFEA' },
  td: { padding: '12px 16px', color: '#1E293B', verticalAlign: 'middle' },
  tableBadge: { backgroundColor: '#FAF9F6', border: '1px solid #ECEAE4', padding: '3px 9px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 },
  statusChip: { backgroundColor: '#FFF7ED', color: '#C2410C', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700 },
  rowActions: { display: 'flex', gap: '6px' },
  updateBtnSm: { border: '1px solid #FDBA74', backgroundColor: '#FFF7ED', color: '#C2410C', padding: '5px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  deleteBtnSm: { border: '1px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626', padding: '5px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  acceptBtn: { border: '1px solid #A7F3D0', backgroundColor: '#ECFDF5', color: '#047857', padding: '5px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  emptyCell: { textAlign: 'center', padding: '28px 16px', color: '#64748B' },
  emptyState: { textAlign: 'center', padding: '36px 16px', color: '#64748B' },
  mutedCenter: { textAlign: 'center', padding: '28px 16px', color: '#64748B' },
  modalBackdrop: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'grid', placeItems: 'center', padding: '16px', zIndex: 50 },
  modalCard: { width: '100%', maxWidth: '500px', backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', border: '1px solid #ECEAE4' },
  modalTitle: { margin: '0 0 12px', fontSize: '20px', fontWeight: 700, color: '#0F172A' },
  deleteCopy: { margin: '0 0 18px', fontSize: '14px', color: '#475569', lineHeight: 1.5 },
  modalForm: { display: 'flex', flexDirection: 'column', gap: '12px' },
  modalRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  modalLabel: { display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12px', fontWeight: 700, color: '#334155' },
  modalInput: { height: '40px', padding: '0 12px', borderRadius: '10px', border: '1px solid #ECEAE4', backgroundColor: '#FAF9F6', fontSize: '14px', color: '#0F172A' },
  modalTextarea: { padding: '10px 12px', borderRadius: '10px', border: '1px solid #ECEAE4', backgroundColor: '#FAF9F6', fontSize: '14px', color: '#0F172A', fontFamily: 'inherit' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' },
  cancelBtn: { border: '1px solid #ECEAE4', backgroundColor: '#FFFFFF', color: '#475569', padding: '9px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
};

export default Dashboard;