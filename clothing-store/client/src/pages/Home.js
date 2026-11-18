import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={styles.page}>
      {/* Hero Section - Elegant Minimalist */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <span style={styles.heroTag}>ESTABLISHED 2026</span>
          <h1 style={styles.heroTitle}>ESSENTIAL WEAR</h1>
          <p style={styles.heroDescription}>
            Timeless silhouettes. Organic materials. Designed for the modern wanderer.
          </p>
          <div style={styles.heroButtons}>
            <Link to="/products" style={styles.primaryButton}>
              SHOP NEW ARRIVALS
            </Link>
            <Link to="/products" style={styles.secondaryButton}>
              OUR STORY
            </Link>
          </div>
        </div>
      </div>
      
      {/* Featured Collection */}
      <div style={styles.container}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>THE COLLECTION</h2>
          <p style={styles.sectionSubtitle}>Handpicked pieces for your seasonal wardrobe</p>
        </div>
        
        <div style={styles.categoryGrid}>
          <Link to="/products?category=Men" style={styles.categoryCard}>
            <div style={{...styles.categoryImage, backgroundImage: 'url(https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=800&q=80)'}}></div>
            <div style={styles.categoryInfo}>
              <h3 style={styles.categoryTitle}>MODERN_MAN</h3>
              <span style={styles.categoryLink}>DISCOVER COLLECTION</span>
            </div>
          </Link>
          
          <Link to="/products?category=Women" style={styles.categoryCard}>
            <div style={{...styles.categoryImage, backgroundImage: 'url(https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80)'}}></div>
            <div style={styles.categoryInfo}>
              <h3 style={styles.categoryTitle}>TIMELESS_WOMAN</h3>
              <span style={styles.categoryLink}>DISCOVER COLLECTION</span>
            </div>
          </Link>
        </div>
      </div>
      
      {/* Minimalist Features */}
      <div style={styles.featuresSection}>
        <div style={styles.container}>
          <div style={styles.featuresGrid}>
            <div style={styles.featureCard}>
              <h3 style={styles.featureTitle}>ORGANIC_ORIGIN</h3>
              <p style={styles.featureDesc}>We source 100% sustainable materials for every garment.</p>
            </div>
            
            <div style={styles.featureCard}>
              <h3 style={styles.featureTitle}>GLOBAL_REACH</h3>
              <p style={styles.featureDesc}>Express shipping to over 150 countries worldwide.</p>
            </div>
            
            <div style={styles.featureCard}>
              <h3 style={styles.featureTitle}>SIMPLE_EXCHANGE</h3>
              <p style={styles.featureDesc}>30-day window for returns and size adjustments.</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Full-Width Visual */}
      <div style={styles.bannerSection}>
        <div style={styles.bannerOverlay}>
          <h2 style={styles.bannerTitle}>CRAFTED WITH INTENT</h2>
          <p style={styles.bannerDesc}>Quality is not an act, it is a habit. Explore our premium basics.</p>
          <Link to="/products" style={styles.bannerButton}>EXPLORE BASICS</Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    backgroundColor: '#fffbeb',
    color: '#451a03',
  },
  hero: {
    height: '100vh',
    width: '100%',
    backgroundImage: 'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.2)), url(https://images.unsplash.com/photo-1523381235212-d73f80385227?auto=format&fit=crop&w=1600&q=80)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    color: '#fff',
    marginBottom: '80px'
  },
  heroContent: {
    maxWidth: '800px',
    padding: '0 20px'
  },
  heroTag: {
    fontSize: '0.9rem',
    letterSpacing: '5px',
    fontWeight: '700',
    marginBottom: '20px',
    display: 'block'
  },
  heroTitle: {
    fontSize: '5rem',
    fontWeight: '900',
    margin: '10px 0',
    letterSpacing: '10px'
  },
  heroDescription: {
    fontSize: '1.2rem',
    marginBottom: '40px',
    fontWeight: '500'
  },
  heroButtons: {
    display: 'flex',
    justifyContent: 'center',
    gap: '20px'
  },
  primaryButton: {
    backgroundColor: '#b45309',
    color: '#fff',
    padding: '16px 40px',
    fontWeight: '700',
    textDecoration: 'none',
    transition: '0.3s',
    letterSpacing: '2px'
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    color: '#fff',
    padding: '16px 40px',
    fontWeight: '700',
    textDecoration: 'none',
    border: '2px solid #fff',
    transition: '0.3s',
    letterSpacing: '2px'
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 40px',
    marginBottom: '100px'
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '60px'
  },
  sectionTitle: {
    fontSize: '2.5rem',
    letterSpacing: '5px',
    fontWeight: '800',
    margin: '0 0 10px 0'
  },
  sectionSubtitle: {
    fontSize: '1.1rem',
    color: '#78350f'
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
    gap: '40px'
  },
  categoryCard: {
    position: 'relative',
    height: '700px',
    overflow: 'hidden',
    textDecoration: 'none',
    transition: 'all 0.5s ease'
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    transition: 'transform 1.2s ease'
  },
  categoryInfo: {
    position: 'absolute',
    bottom: '40px',
    left: '40px',
    color: '#fff'
  },
  categoryTitle: {
    fontSize: '2rem',
    fontWeight: '800',
    margin: '0 0 10px 0',
    letterSpacing: '2px'
  },
  categoryLink: {
    fontSize: '0.9rem',
    fontWeight: '700',
    borderBottom: '2px solid #b45309',
    paddingBottom: '5px'
  },
  featuresSection: {
    backgroundColor: '#fff7ed',
    padding: '100px 0',
    marginBottom: '100px',
    borderTop: '1px solid #fde68a',
    borderBottom: '1px solid #fde68a'
  },
  featuresGrid: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '60px',
    flexWrap: 'wrap'
  },
  featureCard: {
    flex: '1 1 300px',
    textAlign: 'center'
  },
  featureTitle: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#b45309',
    marginBottom: '15px',
    letterSpacing: '2px'
  },
  featureDesc: {
    color: '#78350f',
    lineHeight: '1.7',
    maxWidth: '300px',
    margin: '0 auto'
  },
  bannerSection: {
    height: '600px',
    backgroundImage: 'url(https://images.unsplash.com/photo-1445205170230-053b830c6050?auto=format&fit=crop&w=1600&q=80)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '80px'
  },
  bannerOverlay: {
    backgroundColor: 'rgba(255, 251, 235, 0.9)',
    padding: '60px 80px',
    textAlign: 'center',
    maxWidth: '800px'
  },
  bannerTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    letterSpacing: '4px',
    marginBottom: '20px'
  },
  bannerDesc: {
    fontSize: '1.1rem',
    color: '#78350f',
    marginBottom: '30px'
  },
  bannerButton: {
    backgroundColor: '#451a03',
    color: '#fff',
    padding: '14px 35px',
    fontWeight: '700',
    textDecoration: 'none',
    letterSpacing: '2px'
  }
};

export default Home;
