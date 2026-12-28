import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? '#D1E7DD' : '#F8D7DA';
  const color = type === 'success' ? '#0F5132' : '#842029';
  const border = type === 'success' ? '#BADBCC' : '#F5C2C7';

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000,
        backgroundColor: bg,
        color,
        border: `1px solid ${border}`,
        borderRadius: '6px',
        padding: '12px 18px',
        fontSize: '14px',
        fontWeight: 600,
        boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <span>{message}</span>
      <button
        onClick={onClose}
        style={{
          border: 'none',
          background: 'transparent',
          color,
          cursor: 'pointer',
          fontWeight: 700,
        }}
      >
        ✕
      </button>
    </div>
  );
};

export default Toast;