import React, { useState } from 'react';

export interface ListingCardPreviewProps {
  title: string;
  type: 'SERVICE' | 'PRODUCT';
  category: string;
  priceLabel: string;
  location: string;
  description?: string;
  imageUrl: string | null;
  sellerName?: string;
  onCardClick?: () => void;
  onImageClick?: () => void;
  onCategoryClick?: () => void;
}

const ListingCardPreview: React.FC<ListingCardPreviewProps> = ({
  title,
  type,
  category,
  priceLabel,
  location,
  description,
  imageUrl,
  sellerName = 'ServiceX Seller',
  onCardClick,
  onImageClick,
  onCategoryClick,
}) => {
  const [liked, setLiked] = useState(false);

  return (
    <aside style={styles.wrapper}>
      <p style={styles.eyebrow}>LIVE CARD PREVIEW</p>

      <article
        role="button"
        tabIndex={0}
        onClick={onCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onCardClick?.();
          }
        }}
        style={{
          ...styles.card,
          cursor: onCardClick ? 'pointer' : 'default',
        }}
      >
        <div
          style={{
            ...styles.media,
            cursor: onImageClick ? 'pointer' : 'default',
          }}
          onClick={(e) => {
            if (!onImageClick) return;
            e.stopPropagation();
            onImageClick();
          }}
          title={onImageClick ? 'Click to choose a cover photo' : undefined}
        >
          {imageUrl ? (
            <img src={imageUrl} alt={title || 'Listing preview'} style={styles.img} />
          ) : (
            <div style={styles.placeholder}>
              <span style={{ fontSize: '20px' }}>
                {type === 'SERVICE' ? '🛠️' : '📦'}
              </span>
              <span>Click to upload cover photo</span>
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCategoryClick?.();
            }}
            style={styles.categoryPill}
          >
            {category || 'Category'}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLiked((prev) => !prev);
            }}
            style={styles.heartBtn}
            aria-label="Toggle favorite"
          >
            {liked ? '♥' : '♡'}
          </button>
        </div>

        <div style={styles.body}>
          <div style={styles.sellerRow}>
            <span>{sellerName}</span>
            <span style={styles.verifiedDot}>●</span>
          </div>

          <h3 style={styles.title}>
            {title.trim() || 'Your listing title appears here'}
          </h3>

          <div style={styles.price}>{priceLabel}</div>

          <div style={styles.footer}>
            <span>📍 {location.trim() || 'District / City'}</span>
            <span style={styles.rating}>
              <span style={{ color: '#D9643D' }}>★</span> New
            </span>
          </div>

          {description?.trim() && (
            <p style={styles.desc}>{description.trim()}</p>
          )}
        </div>
      </article>
    </aside>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    position: 'sticky',
    top: '92px',
  },
  eyebrow: {
    margin: '0 0 12px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.12em',
    color: '#D9643D',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid #E8E6DF',
    boxShadow: '0 8px 24px rgba(22, 48, 43, 0.05)',
  },
  media: {
    position: 'relative',
    aspectRatio: '4 / 3',
    backgroundColor: '#E8E6DF',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    color: '#64748B',
    fontSize: '13px',
  },
  categoryPill: {
    position: 'absolute',
    top: '14px',
    left: '14px',
    border: 'none',
    backgroundColor: '#FFFFFF',
    color: '#16302B',
    fontSize: '12px',
    fontWeight: 600,
    padding: '6px 12px',
    borderRadius: '999px',
    cursor: 'pointer',
  },
  heartBtn: {
    position: 'absolute',
    top: '14px',
    right: '14px',
    width: '34px',
    height: '34px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#FFFFFF',
    color: '#D9643D',
    display: 'grid',
    placeItems: 'center',
    fontSize: '16px',
    cursor: 'pointer',
  },
  body: {
    padding: '18px 22px 22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    textAlign: 'center',
  },
  sellerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#64748B',
  },
  verifiedDot: {
    fontSize: '9px',
    color: '#16302B',
  },
  title: {
    margin: '2px 0',
    fontSize: '18px',
    fontWeight: 700,
    color: '#16302B',
  },
  price: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#16302B',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '10px',
    fontSize: '12px',
    color: '#64748B',
  },
  rating: {
    color: '#334155',
    fontWeight: 600,
  },
  desc: {
    margin: '10px 0 0',
    paddingTop: '10px',
    borderTop: '1px solid #F1EFEA',
    fontSize: '13px',
    color: '#475569',
    lineHeight: 1.45,
    textAlign: 'left',
  },
};

export default ListingCardPreview;