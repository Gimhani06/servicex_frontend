import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer style={styles.footer}>
      © 2026 ServiceX Marketplace
    </footer>
  );
};

const styles: Record<string, React.CSSProperties> = {
  footer: {
    backgroundColor: '#212529',
    color: '#CBD5E1',
    textAlign: 'center',
    padding: '12px',
    fontSize: '13px',
    marginTop: 'auto',
  },
};

export default Footer;