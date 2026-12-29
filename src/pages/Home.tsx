import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface ServiceItem {
  id: string;
  category: string;
  provider: string;
  title: string;
  price: string;
  location: string;
  rating: string;
  reviews: number;
  image: string;
}

interface ProductItem {
  id: string;
  title: string;
  price: string;
  seller: string;
  location: string;
  image: string;
}

const SAMPLE_SERVICES: ServiceItem[] = [
  {
    id: 's1',
    category: 'Home & living',
    provider: 'Maya Silva',
    title: 'Thoughtful home organising',
    price: 'From Rs. 4,500',
    location: 'Colombo 05',
    rating: '4.9',
    reviews: 48,
    image:
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 's2',
    category: 'Home repairs',
    provider: 'Nimal & Sons',
    title: 'Interior painting & finishing',
    price: 'Contact for quote',
    location: 'Nugegoda',
    rating: '4.8',
    reviews: 76,
    image:
      'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 's3',
    category: 'Tutoring',
    provider: 'Ayesha Perera',
    title: 'One-to-one maths tutoring',
    price: 'Rs. 2,000 / hour',
    location: 'Kandy',
    rating: '5.0',
    reviews: 31,
    image:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
  },
];

const SAMPLE_PRODUCTS: ProductItem[] = [
  {
    id: 'p1',
    title: 'Hand-thrown ceramic set',
    price: 'Rs. 8,900',
    seller: 'Studio Kumbal',
    location: 'Galle',
    image:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p2',
    title: 'Restored teak lounge chair',
    price: 'Rs. 42,000',
    seller: 'Found Again',
    location: 'Colombo 03',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p3',
    title: 'Woven market basket',
    price: 'Rs. 3,200',
    seller: 'Palm & Reed',
    location: 'Matara',
    image:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'p4',
    title: 'Linen table collection',
    price: 'Rs. 6,750',
    seller: 'Everyday Cloth',
    location: 'Negombo',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Create your profile',
    desc: 'Tell neighbours what makes your work special.',
  },
  {
    number: '02',
    title: 'Publish your listing',
    desc: 'Add the details, price, area and a few photos.',
  },
  {
    number: '03',
    title: 'Connect locally',
    desc: 'Chat directly and make arrangements together.',
  },
];

const HeartIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill={filled ? '#D9643D' : 'none'}
    stroke={filled ? '#D9643D' : '#1E293B'}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const PinIcon: React.FC = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ShowcaseSections: React.FC = () => {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={styles.page}>
      <main style={styles.container}>
        {/* Section 1: Services */}
        <section id="services" style={styles.section}>
          <p style={styles.eyebrow}>RECOMMENDED NEAR YOU</p>
          <div style={styles.sectionHeader}>
            <h2 style={styles.serifHeading}>
              Trusted hands for the things that matter.
            </h2>
            <Link to="/services" style={styles.viewAllLink}>
              View all services →
            </Link>
          </div>

          <div style={styles.servicesGrid}>
            {SAMPLE_SERVICES.map((item) => (
              <article key={item.id} style={styles.serviceCard}>
                <div style={styles.serviceImageWrap}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={styles.serviceImage}
                  />
                  <span style={styles.categoryBadge}>{item.category}</span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    style={styles.heartBtn}
                    aria-label="Save listing"
                  >
                    <HeartIcon filled={!!favorites[item.id]} />
                  </button>
                </div>

                <div style={styles.serviceBody}>
                  <div style={styles.providerRow}>
                    <span style={styles.providerName}>{item.provider}</span>
                    <span style={styles.verifiedDot} title="Verified">●</span>
                  </div>
                  <h3 style={styles.cardTitle}>{item.title}</h3>
                  <div style={styles.servicePrice}>{item.price}</div>

                  <div style={styles.serviceMeta}>
                    <span style={styles.locationText}>
                      <PinIcon />
                      {item.location}
                    </span>
                    <span style={styles.ratingText}>
                      <span style={{ color: '#D9643D' }}>★</span>{' '}
                      <strong>{item.rating}</strong> ({item.reviews})
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 2: Products */}
        <section id="products" style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.serifHeading}>
              Beautiful things, already nearby.
            </h2>
            <Link to="/products" style={styles.viewAllLink}>
              Browse all products →
            </Link>
          </div>

          <div style={styles.productsGrid}>
            {SAMPLE_PRODUCTS.map((item) => (
              <article key={item.id} style={styles.productCard}>
                <div style={styles.productImageWrap}>
                  <img
                    src={item.image}
                    alt={item.title}
                    style={styles.productImage}
                  />
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item.id)}
                    style={styles.heartBtn}
                    aria-label="Save product"
                  >
                    <HeartIcon filled={!!favorites[item.id]} />
                  </button>
                </div>

                <div style={styles.productBody}>
                  <h3 style={styles.productTitle}>{item.title}</h3>
                  <div style={styles.productPrice}>{item.price}</div>
                  <div style={styles.productSeller}>
                    {item.seller} · {item.location}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 3: CTA Split Banner */}
        <section id="how-it-works" style={styles.ctaBanner}>
          <div style={styles.ctaLeft}>
            <p style={styles.ctaEyebrow}>HAVE SOMETHING TO OFFER?</p>
            <h2 style={styles.ctaHeading}>
              Your skills belong in the neighbourhood.
            </h2>
            <p style={styles.ctaSubtext}>
              Whether it&apos;s a practical service or something you&apos;ve made, finding
              your first local customer takes only a few minutes.
            </p>
            <Link to="/add-listing" style={styles.ctaButton}>
              Create a free listing →
            </Link>
          </div>

          <div style={styles.ctaRight}>
            <div style={styles.stepsStack}>
              {STEPS.map((step) => (
                <div key={step.number} style={styles.stepCard}>
                  <span style={styles.stepNum}>{step.number}</span>
                  <div>
                    <div style={styles.stepTitle}>{step.title}</div>
                    <div style={styles.stepDesc}>{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F3F2EC',
    color: '#16302B',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  container: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '48px 24px 80px',
  },
  section: {
    marginBottom: '68px',
  },
  eyebrow: {
    margin: '0 0 10px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.12em',
    color: '#D9643D',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: '16px',
    marginBottom: '26px',
    flexWrap: 'wrap',
  },
  serifHeading: {
    margin: 0,
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '38px',
    lineHeight: 1.15,
    fontWeight: 700,
    color: '#16302B',
    maxWidth: '560px',
    letterSpacing: '-0.02em',
  },
  viewAllLink: {
    textDecoration: 'none',
    color: '#16302B',
    fontSize: '14px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  servicesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
    gap: '22px',
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    overflow: 'hidden',
    border: '1px solid #E8E6DF',
    boxShadow: '0 4px 16px rgba(22, 48, 43, 0.04)',
    display: 'flex',
    flexDirection: 'column',
  },
  serviceImageWrap: {
    position: 'relative',
    aspectRatio: '4 / 3',
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  serviceImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  categoryBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    backgroundColor: '#FFFFFF',
    color: '#16302B',
    fontSize: '11px',
    fontWeight: 600,
    padding: '5px 10px',
    borderRadius: '999px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
  },
  heartBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '34px',
    height: '34px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: '#FFFFFF',
    display: 'grid',
    placeItems: 'center',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  serviceBody: {
    padding: '18px 20px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  providerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  providerName: {
    fontSize: '12px',
    color: '#64748B',
    fontWeight: 500,
  },
  verifiedDot: {
    fontSize: '10px',
    color: '#16302B',
  },
  cardTitle: {
    margin: '0 0 8px',
    fontSize: '17px',
    fontWeight: 700,
    color: '#16302B',
  },
  servicePrice: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#16302B',
  },
  serviceMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '6px',
    fontSize: '12px',
    color: '#64748B',
  },
  locationText: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  },
  ratingText: {
    color: '#334155',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
  },
  productCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  productImageWrap: {
    position: 'relative',
    aspectRatio: '1 / 1.05',
    borderRadius: '18px',
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  productBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  productTitle: {
    margin: 0,
    fontSize: '15px',
    fontWeight: 700,
    color: '#16302B',
  },
  productPrice: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#D9643D',
  },
  productSeller: {
    fontSize: '12px',
    color: '#64748B',
  },
  ctaBanner: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    borderRadius: '24px',
    overflow: 'hidden',
    marginTop: '24px',
  },
  ctaLeft: {
    backgroundColor: '#D96B43',
    color: '#FFFFFF',
    padding: '52px 44px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  ctaEyebrow: {
    margin: '0 0 14px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.12em',
    opacity: 0.9,
  },
  ctaHeading: {
    margin: '0 0 18px',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: '40px',
    lineHeight: 1.1,
    fontWeight: 700,
    letterSpacing: '-0.02em',
  },
  ctaSubtext: {
    margin: '0 0 28px',
    fontSize: '15px',
    lineHeight: 1.6,
    maxWidth: '400px',
    opacity: 0.95,
  },
  ctaButton: {
    textDecoration: 'none',
    backgroundColor: '#FFFFFF',
    color: '#16302B',
    padding: '13px 22px',
    borderRadius: '999px',
    fontSize: '14px',
    fontWeight: 700,
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  ctaRight: {
    backgroundColor: '#F3BA5E',
    padding: '44px 36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsStack: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  stepCard: {
    backgroundColor: '#FAF9F5',
    borderRadius: '14px',
    padding: '18px 20px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '18px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
  },
  stepNum: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#D9643D',
    marginTop: '2px',
  },
  stepTitle: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#16302B',
    marginBottom: '4px',
  },
  stepDesc: {
    fontSize: '13px',
    color: '#64748B',
    lineHeight: 1.45,
  },
};

export default ShowcaseSections;