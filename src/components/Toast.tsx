import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === 'success';

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        maxWidth: '380px',
        padding: '12px 16px',
        borderRadius: '12px',
        border: `1px solid ${isSuccess ? '#A7F3D0' : '#FECACA'}`,
        backgroundColor: isSuccess ? '#ECFDF5' : '#FEF2F2',
        color: isSuccess ? '#047857' : '#DC2626',
        fontSize: '13px',
        fontWeight: 600,
        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.12)',
      }}
      role="alert"
    >
      <span style={{ flex: 1, lineHeight: 1.4 }}>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        style={{
          border: 'none',
          background: 'transparent',
          color: 'inherit',
          fontSize: '16px',
          fontWeight: 700,
          cursor: 'pointer',
          padding: 0,
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  );
};

export default Toast;