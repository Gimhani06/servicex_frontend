import React from 'react';
import { useNavigate } from 'react-router-dom';

export interface OrderHistoryItem {
  id: string;
  title: string;
  createdAt: string;
  totalLabel: string;
  status: string;
}

export interface OrderHistoryCardProps {
  orders?: OrderHistoryItem[];
  onStartOrdering?: () => void;
  startOrderingPath?: string;
}

const OrderHistoryCard: React.FC<OrderHistoryCardProps> = ({
  orders = [],
  onStartOrdering,
  startOrderingPath = '/',
}) => {
  const navigate = useNavigate();

  const handleStart = () => {
    if (onStartOrdering) {
      onStartOrdering();
      return;
    }
    navigate(startOrderingPath);
  };

  return (
    <section style={styles.page} aria-label="Order History">
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Order History</h2>
          <p style={styles.subtitle}>{orders.length} total orders</p>
        </div>

        {orders.length === 0 ? (
          <div style={styles.emptyState}>
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#B8BCC4"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>

            <div style={styles.emptyTitle}>No orders yet</div>
            <button type="button" onClick={handleStart} style={styles.ctaButton}>
              Start Ordering
            </button>
          </div>
        ) : (
          <ul style={styles.list}>
            {orders.map((order) => (
              <li key={order.id} style={styles.listRow}>
                <div>
                  <div style={styles.orderTitle}>{order.title}</div>
                  <div style={styles.orderMeta}>{order.createdAt}</div>
                </div>
                <div style={styles.orderRight}>
                  <span style={styles.orderTotal}>{order.totalLabel}</span>
                  <span style={styles.orderStatus}>{order.status}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    backgroundColor: '#FAF9F6',
    padding: '32px 24px 64px',
  },
  card: {
    maxWidth: '1040px',
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    border: '1px solid #ECEAE4',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
  },
  header: {
    padding: '24px 32px 20px',
    borderBottom: '1px solid #F1EFEA',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 600,
    color: '#1E293B',
  },
  subtitle: {
    margin: '4px 0 0',
    fontSize: '13px',
    color: '#64748B',
  },
  emptyState: {
    padding: '72px 24px 78px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
  },
  emptyTitle: {
    fontSize: '14px',
    color: '#64748B',
  },
  ctaButton: {
    marginTop: '4px',
    border: 'none',
    borderRadius: '8px',
    backgroundColor: '#F26419',
    color: '#FFFFFF',
    padding: '11px 22px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  listRow: {
    padding: '18px 32px',
    borderBottom: '1px solid #F1EFEA',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
  },
  orderTitle: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#0F172A',
  },
  orderMeta: {
    fontSize: '12px',
    color: '#64748B',
    marginTop: '2px',
  },
  orderRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  orderTotal: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#16302B',
  },
  orderStatus: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#D9643D',
    backgroundColor: '#FFF3EC',
    padding: '4px 10px',
    borderRadius: '999px',
  },
};

export default OrderHistoryCard;