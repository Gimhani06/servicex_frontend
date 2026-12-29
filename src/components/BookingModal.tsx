import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

interface BookingModalProps {
  listingId: string | number;
  listingTitle: string;
  bookingsRoute?: string;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  listingId,
  listingTitle,
  bookingsRoute = '/bookings',
  onClose,
}) => {
  const navigate = useNavigate();
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const res = await api.post('/api/bookings', {
        listingId,
        preferredDate,
        message: message.trim(),
      });

      onClose();
      navigate(bookingsRoute, {
        replace: false,
        state: {
          bookedNotice: `"${listingTitle}" සඳහා booking එක සාර්ථකව යවන ලදී.`,
          bookingId: res.data?.id,
        },
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg =
          (err.response?.data as { message?: string } | undefined)?.message ||
          err.message ||
          'Booking එක යැවීමට නොහැකි විය.';
        setError(msg);
      } else {
        setError('Booking එක යැවීමට නොහැකි විය.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={modalStyles.backdrop} onClick={onClose}>
      <div style={modalStyles.card} onClick={(e) => e.stopPropagation()}>
        <h3 style={modalStyles.title}>Book: {listingTitle}</h3>
        <form onSubmit={handleSubmit} style={modalStyles.form}>
          <label style={modalStyles.label}>
            Preferred Date
            <input
              type="date"
              required
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              style={modalStyles.input}
            />
          </label>
          <label style={modalStyles.label}>
            Message
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details or preferred timing..."
              style={modalStyles.textarea}
            />
          </label>
          {error && (
            <div role="alert" style={modalStyles.error}>
              {error}
            </div>
          )}
          <div style={modalStyles.actions}>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              style={modalStyles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={modalStyles.submitBtn}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const modalStyles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    display: 'grid',
    placeItems: 'center',
    padding: '16px',
    zIndex: 60,
  },
  card: {
    width: '100%',
    maxWidth: '460px',
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    padding: '24px',
    border: '1px solid #ECEAE4',
  },
  title: { margin: '0 0 14px', fontSize: '20px', fontWeight: 700, color: '#0F172A' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '12px',
    fontWeight: 700,
    color: '#334155',
  },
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
  error: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '10px',
    padding: '10px 12px',
    fontSize: '13px',
  },
  actions: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' },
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