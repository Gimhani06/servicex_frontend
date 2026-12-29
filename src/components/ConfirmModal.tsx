import React from 'react';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  return (
    <div style={styles.backdrop}>
      <div style={styles.card}>
        <h3 style={styles.title}>{title}</h3>
        <p style={styles.message}>{message}</p>
        <div style={styles.btnRow}>
          <button type="button" onClick={onConfirm} style={styles.confirmBtn}>
            {confirmText}
          </button>
          <button type="button" onClick={onCancel} style={styles.cancelBtn}>
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '16px',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE2E6',
    borderRadius: '6px',
    padding: '24px',
  },
  title: { margin: '0 0 10px', color: '#212529', fontSize: '18px' },
  message: { margin: '0 0 20px', color: '#6C757D', fontSize: '14px', lineHeight: 1.5 },
  btnRow: { display: 'flex', justifyContent: 'flex-end', gap: '10px' },
  confirmBtn: {
    backgroundColor: '#DC3545',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  cancelBtn: {
    backgroundColor: '#6C757D',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontWeight: 600,
  },
};

export default ConfirmModal;