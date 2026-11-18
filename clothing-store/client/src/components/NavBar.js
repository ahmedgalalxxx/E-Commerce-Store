import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';

const NavBar = () => {
  const { isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    // Redirect to home page
    navigate('/');
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.logo}>
        <Link to="/" style={styles.logoLink}>AURA LUXE</Link>
      </div>
      <ul style={styles.navLinks}>
        <li>
          <Link to="/" style={styles.link}>Home</Link>
        </li>
        <li>
          <Link to="/products" style={styles.link}>Products</Link>
        </li>
        <li>
          <Link to="/test-auth" style={styles.link}>Test Auth</Link>
        </li>
        {isLoggedIn ? (
          <>
            <li>
              <Link to="/cart" style={styles.link}>Cart</Link>
            </li>
            <li>
              <Link to="/wishlist" style={styles.link}>Wishlist</Link>
            </li>
            <li>
              <Link to="/orders" style={styles.link}>Orders</Link>
            </li>
            {isAdmin && (
              <li>
                <Link to="/admin" style={styles.link}>Admin Dashboard</Link>
              </li>
            )}
            <li>
              <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/login" style={styles.link}>Login</Link>
            </li>
            <li>
              <Link to="/register" style={styles.link}>Register</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 40px',
    backgroundColor: '#451a03',
    color: '#fff'
  },
  logo: {
    fontSize: '1.5rem',
    fontWeight: '900',
    letterSpacing: '3px'
  },
  logoLink: {
    color: '#fde68a',
    textDecoration: 'none'
  },
  navLinks: {
    display: 'flex',
    listStyle: 'none',
    gap: '30px'
  },
  link: {
    color: '#fff',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  logoutBtn: {
    background: 'none',
    border: '1px solid #b45309',
    color: '#b45309',
    padding: '5px 15px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: '700'
  }
};

export default NavBar; 