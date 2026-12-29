import React from 'react';
import { useNavigate } from 'react-router-dom';

export interface ListingActionTarget {
  id: string | number;
  ownerId?: string | number;
  title: string;
}

interface ListingActionButtonsProps {
  listing: ListingActionTarget;
  onBook: (listing: ListingActionTarget) => void;
  messagesRoute?: string;
  compact?: boolean;
}

export const ListingActionButtons: React.FC<ListingActionButtonsProps> = ({
  listing,
  onBook,
  messagesRoute = '/messages',
  compact = false,
}) => {
  const navigate = useNavigate();

  const handleMessage = () => {
    navigate(messagesRoute, {
      state: {
        listingId: listing.id,
        recipientId: listing.ownerId,
        listingTitle: listing.title,
      },
    });
  };

  return (
    <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
      <button
        type="button"
        onClick={() => onBook(listing)}
        style={{
          flex: 1,
          border: 'none',
          backgroundColor: '#F26419',
          color: '#FFFFFF',
          borderRadius: '10px',
          padding: compact ? '7px 10px' : '10px 12px',
          fontSize: compact ? '12px' : '13px',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Book
      </button>

      <button
        type="button"
        onClick={handleMessage}
        style={{
          flex: 1,
          border: '1px solid #CBD5E1',
          backgroundColor: '#FFFFFF',
          color: '#0F172A',
          borderRadius: '10px',
          padding: compact ? '7px 10px' : '10px 12px',
          fontSize: compact ? '12px' : '13px',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Message
      </button>
    </div>
  );
};