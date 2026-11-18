import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import '../styles/CustomerHeader.css';

const CustomerHeader = () => {
  const { isLoggedIn, logout, currentUser, cartCount } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const dropdownRef = useRef(null);
  const collectionsRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  
  const navigate = useNavigate();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      
      if (collectionsRef.current && !collectionsRef.current.contains(event.target)) {
        setCollectionsOpen(false);
      }
      
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target) && 
          !event.target.classList.contains('hamburger-icon') && 
          !event.target.parentElement.classList.contains('hamburger-icon')) {
        setMobileMenuOpen(false);
      }
      
      if (searchRef.current && !searchRef.current.contains(event.target) && 
          !event.target.classList.contains('search-icon')) {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Focus search input when search is opened
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
    setCollectionsOpen(false);
  };

  const toggleCollections = () => {
    setCollectionsOpen(!collectionsOpen);
    setDropdownOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
  };

  const handleNavLinkClick = () => {
    setMobileMenuOpen(false);
  };
  
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <header className="customer-header">
      <div className="logo">
        <Link to="/" className="logo-link">AURA LUXE</Link>
      </div>
      
      {/* Desktop Navigation */}
      <nav className="desktop-nav">
        <ul className="nav-list">
          <li className="nav-item">
            <Link to="/" className="nav-link">Home</Link>
          </li>
          
          <li className="nav-item" ref={collectionsRef}>
            <button onClick={toggleCollections} className="nav-link dropdown-button" style={{background: 'none', border: 'none', cursor: 'pointer', padding: '5px 0'}}>
              Collections <span className="caret-down" style={{fontSize: '0.6rem', marginLeft: '5px'}}>▼</span>
            </button>
            {collectionsOpen && (
              <div className="dropdown">
                <Link to="/products?category=Men" className="dropdown-item" onClick={() => setCollectionsOpen(false)}>Men's Wear</Link>
                <Link to="/products?category=Women" className="dropdown-item" onClick={() => setCollectionsOpen(false)}>Women's Wear</Link>
                <Link to="/products" className="dropdown-item" onClick={() => setCollectionsOpen(false)}>All Products</Link>
              </div>
            )}
          </li>

          <li className="nav-item">
            <Link to="/products" className="nav-link">Shop All</Link>
          </li>
        </ul>
      </nav>

      {/* Header Actions */}
      <div className="header-actions" style={{display: 'flex', alignItems: 'center', gap: '25px', marginLeft: 'auto'}}>
        {/* Search Component */}
        <div className="search-container" ref={searchRef} style={{margin: 0}}>
          <button 
            className="search-icon-btn" 
            onClick={toggleSearch} 
            aria-label="Search"
          >
            <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
          
          <form 
            className={`search-form ${searchOpen ? 'open' : ''}`} 
            onSubmit={handleSearchSubmit}
          >
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
              placeholder="Search..."
              aria-label="Search"
            />
          </form>
        </div>

        <Link to="/cart" className="cart-link" style={{position: 'relative', display: 'flex', alignItems: 'center', color: 'inherit'}}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V6l-3-4Z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          {cartCount > 0 && (
            <span className="cart-badge" style={{
              position: 'absolute',
              top: '-8px',
              right: '-10px',
              backgroundColor: '#b45309',
              color: '#fff',
              fontSize: '0.6rem',
              fontWeight: '900',
              padding: '2px 5px',
              borderRadius: '50%',
              minWidth: '16px',
              textAlign: 'center',
              border: '2px solid #fffbeb'
            }}>
              {cartCount}
            </span>
          )}
        </Link>

        {isLoggedIn ? (
          <div className="nav-item" ref={dropdownRef} style={{position: 'relative'}}>
            <button onClick={toggleDropdown} className="dropdown-button" style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center'}}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </button>
            
            {dropdownOpen && (
              <div className="dropdown" style={{right: 0, marginTop: '15px'}}>
                <div style={{padding: '12px 20px', borderBottom: '1px solid #fde68a', fontSize: '0.7rem', fontWeight: '800', color: '#78350f', textTransform: 'uppercase'}}>
                  {currentUser?.first_name || 'Account'}
                </div>
                <Link to="/account/orders" className="dropdown-item" onClick={() => setDropdownOpen(false)}>My Orders</Link>
                <Link to="/wishlist" className="dropdown-item" onClick={() => setDropdownOpen(false)}>Wishlist</Link>
                <Link to="/addresses" className="dropdown-item" onClick={() => setDropdownOpen(false)}>Addresses</Link>
                <button onClick={handleLogout} className="dropdown-logout" style={{width: '100%', textAlign: 'left', background: 'none', borderTop: '1px solid #fde68a', padding: '12px 20px', cursor: 'pointer', color: '#b45309', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem'}}>Logout</button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="login-link" style={{display: 'flex', alignItems: 'center', color: 'inherit'}}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </Link>
        )}
      </div>
      
      {/* Hamburger Menu Icon */}
      <div className="hamburger-icon" onClick={toggleMobileMenu} style={{marginLeft: '20px'}}>
        <span className={`hamburger-bar ${mobileMenuOpen ? 'open' : ''}`}></span>
        <span className={`hamburger-bar ${mobileMenuOpen ? 'open' : ''}`}></span>
        <span className={`hamburger-bar ${mobileMenuOpen ? 'open' : ''}`}></span>
      </div>

      {/* Mobile Menu */}
      <div 
        ref={mobileMenuRef}
        className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}
        style={{
          position: 'fixed',
          top: 0,
          right: mobileMenuOpen ? 0 : '-100%',
          width: '100%',
          height: '100vh',
          backgroundColor: '#fffbeb',
          zIndex: 1000,
          transition: 'right 0.3s ease',
          padding: '80px 40px'
        }}
      >
        <nav className="mobile-nav">
          <ul className="mobile-nav-list" style={{display: 'flex', flexDirection: 'column', gap: '30px'}}>
            <li><Link to="/" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Home</Link></li>
            <li><Link to="/products?category=Men" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Men's Wear</Link></li>
            <li><Link to="/products?category=Women" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Women's Wear</Link></li>
            <li><Link to="/products" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Shop All</Link></li>
            
            {isLoggedIn ? (
              <>
                <li><Link to="/cart" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Cart ({cartCount})</Link></li>
                <li><Link to="/wishlist" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Wishlist</Link></li>
                <li><button onClick={handleLogout} className="nav-link" style={{fontSize: '1.5rem', background: 'none', border: 'none', padding: 0, color: '#b45309'}}>Logout</button></li>
              </>
            ) : (
              <li><Link to="/login" className="nav-link" style={{fontSize: '1.5rem'}} onClick={handleNavLinkClick}>Login / Register</Link></li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default CustomerHeader;
