import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cartService } from '../services/api';
import { useAuth } from '../services/authContext';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(5.99); // Default shipping cost
  const navigate = useNavigate();
  const { refreshCartCount } = useAuth();

  useEffect(() => {
    fetchCartItems();
  }, []);

  // Calculate totals when cart items change
  useEffect(() => {
    if (cartItems && cartItems.length) {
      calculateTotals();
    } else {
      setSubtotal(0);
    }
  }, [cartItems]);

  const fetchCartItems = async () => {
    try {
      setLoading(true);
      const response = await cartService.getCart();
      
      // Ensure items is always an array
      const items = response.data && response.data.items ? response.data.items : [];
      
      setCartItems(items);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cart:', error);
      if (error.response && error.response.status === 401) {
        // Redirect to login if not authenticated
        navigate('/login');
        return;
      }
      setError('Failed to load cart items. Please try again later.');
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const total = cartItems.reduce((sum, item) => {
      const price = item.product_variant?.price || 0;
      return sum + (price * item.quantity);
    }, 0);
    
    setSubtotal(total);
    
    // Free shipping for orders over $50
    if (total >= 50) {
      setShipping(0);
    } else {
      setShipping(5.99);
    }
  };

  const handleUpdateQuantity = async (itemId, quantity) => {
    try {
      if (quantity <= 0) {
        await cartService.removeFromCart(itemId);
      } else {
        await cartService.updateCartItem(itemId, quantity);
      }
      fetchCartItems(); // Refresh cart
      refreshCartCount(); // Refresh header count
    } catch (error) {
      console.error('Error updating cart item:', error);
      alert('Failed to update item. Please try again.');
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await cartService.removeFromCart(itemId);
      fetchCartItems(); // Refresh cart
      refreshCartCount(); // Refresh header count
    } catch (error) {
      console.error('Error removing cart item:', error);
      alert('Failed to remove item. Please try again.');
    }
  };

  const proceedToCheckout = () => {
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div style={styles.pageContainer}>
        <div style={styles.loadingContainer}>
          <div style={styles.loader}></div>
          <p>INITIALIZING_SECURE_LINK...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.pageContainer}>
        <div style={styles.errorContainer}>
          <h2>CRITICAL_CONNECTION_FAILURE</h2>
          <p>{error}</p>
          <Link to="/products" style={styles.shopButton}>RETRY_DISCOVERY</Link>
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div style={styles.pageContainer}>
        <div style={styles.emptyCartContainer}>
          <div style={styles.emptyCartIcon}>🛍️</div>
          <h2>LOADOUT_EMPTY</h2>
          <p>Your gear inventory is currently unpopulated.</p>
          <Link to="/products" style={styles.shopButton}>ACQUIRE_ESSENTIALS</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.pageContainer}>
      <div style={styles.container}>
        <h1 style={styles.title}>SHOPPING_LOADOUT</h1>
        
        <div style={styles.cartLayout}>
          <div style={styles.cartItemsSection}>
            <div style={styles.cartHeader}>
              <div style={styles.productColumn}>MODULE</div>
              <div style={styles.priceColumn}>UNIT_VAL</div>
              <div style={styles.quantityColumn}>QTY</div>
              <div style={styles.totalColumn}>SUM_TOTAL</div>
              <div style={styles.actionsColumn}></div>
            </div>
            
            <div style={styles.cartItems}>
              {cartItems.map(item => {
                const productVariant = item.product_variant || {};
                const product = productVariant.product || {};
                
                return (
                  <div key={item.id} style={styles.cartItem}>
                    <div style={styles.productColumn}>
                      <div style={styles.productInfo}>
                        <img 
                          src={product.images || '/img/placeholder-product.jpg'} 
                          alt={product.name || 'Product'} 
                          style={styles.itemImage} 
                          onError={(e) => {
                            e.target.onerror = null; 
                            e.target.src='https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                        <div style={styles.itemDetails}>
                          <Link to={`/products/${product.id || '#'}`} style={styles.productName}>
                            {product.name || 'Unknown Module'}
                          </Link>
                          <div style={styles.variantDetails}>
                            {productVariant.color && <span>COLOR: {productVariant.color}</span>}
                            {productVariant.size && <span>SIZE: {productVariant.size}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div style={styles.priceColumn}>
                      ${productVariant.price || '0.00'}
                    </div>
                    
                    <div style={styles.quantityColumn}>
                      <div style={styles.quantityControl}>
                        <button 
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          style={styles.quantityButton}
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          readOnly
                          value={item.quantity}
                          style={styles.quantityInput}
                          aria-label="Quantity"
                        />
                        <button 
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          style={styles.quantityButton}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    <div style={styles.totalColumn}>
                      ${((productVariant.price || 0) * item.quantity).toFixed(2)}
                    </div>
                    
                    <div style={styles.actionsColumn}>
                      <button 
                        onClick={() => handleRemoveItem(item.id)}
                        style={styles.removeButton}
                        aria-label="Remove item"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div style={styles.cartActions}>
              <Link to="/products" style={styles.continueShopping}>
                CONTINUE_ACQUISITION
              </Link>
            </div>
          </div>
          
          <div style={styles.orderSummarySection}>
            <div style={styles.orderSummary}>
              <h2 style={styles.summaryTitle}>DATA_SUMMARY</h2>
              
              <div style={styles.summaryRow}>
                <span>SUBTOTAL</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              <div style={styles.summaryRow}>
                <span>TRANSIT_FEE</span>
                <span>{shipping === 0 ? 'COMPLIMENTARY' : `$${shipping.toFixed(2)}`}</span>
              </div>
              
              {shipping === 0 && (
                <div style={styles.freeShippingMessage}>
                  LIMIT_REACHED: TRANSIT_FEE_WAIVED
                </div>
              )}
              
              <div style={styles.divider}></div>
              
              <div style={styles.totalRow}>
                <span>GRAND_TOTAL</span>
                <span>${(subtotal + shipping).toFixed(2)}</span>
              </div>
              
              <button 
                onClick={proceedToCheckout}
                style={styles.checkoutButton}
                disabled={cartItems.length === 0}
              >
                EXECUTE_PURCHASE
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageContainer: {
    backgroundColor: '#fffbeb',
    minHeight: '100vh',
    paddingBottom: '40px'
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '60px 40px'
  },
  title: {
    marginBottom: '40px',
    color: '#451a03',
    fontSize: '2.5rem',
    fontWeight: '900',
    letterSpacing: '5px',
    textTransform: 'uppercase'
  },
  cartLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 380px',
    gap: '40px',
    alignItems: 'start'
  },
  cartItemsSection: {
    backgroundColor: '#fff',
    border: '1px solid #fde68a',
    boxShadow: '0 10px 25px rgba(180, 83, 9, 0.05)'
  },
  cartHeader: {
    display: 'grid',
    gridTemplateColumns: '3fr 1fr 1.5fr 1fr 40px',
    padding: '20px 30px',
    borderBottom: '1px solid #fde68a',
    fontWeight: '800',
    fontSize: '0.75rem',
    letterSpacing: '2px',
    color: '#78350f',
    backgroundColor: '#fff7ed'
  },
  productColumn: {
    display: 'flex',
    alignItems: 'center'
  },
  priceColumn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  quantityColumn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  totalColumn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionsColumn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cartItems: {
    display: 'flex',
    flexDirection: 'column'
  },
  cartItem: {
    display: 'grid',
    gridTemplateColumns: '3fr 1fr 1.5fr 1fr 40px',
    padding: '30px',
    borderBottom: '1px solid #fff7ed',
    alignItems: 'center'
  },
  productInfo: {
    display: 'flex',
    alignItems: 'center'
  },
  itemImage: {
    width: '100px',
    height: '133px',
    objectFit: 'cover',
    marginRight: '25px',
    border: '1px solid #fde68a'
  },
  itemDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  productName: {
    fontSize: '1.1rem',
    fontWeight: '800',
    color: '#451a03',
    textDecoration: 'none',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  variantDetails: {
    display: 'flex',
    flexDirection: 'column',
    fontSize: '0.7rem',
    color: '#78350f',
    fontWeight: '700',
    letterSpacing: '1px'
  },
  quantityControl: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid #fde68a',
    backgroundColor: '#fffbeb'
  },
  quantityButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '35px',
    height: '35px',
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '1.2rem',
    cursor: 'pointer',
    color: '#b45309'
  },
  quantityInput: {
    width: '40px',
    height: '35px',
    border: 'none',
    borderRight: '1px solid #fde68a',
    borderLeft: '1px solid #fde68a',
    textAlign: 'center',
    fontSize: '0.9rem',
    fontWeight: '800',
    backgroundColor: '#fff'
  },
  removeButton: {
    fontSize: '1.5rem',
    background: 'none',
    cursor: 'pointer',
    color: '#b45309',
    opacity: 0.5,
    transition: '0.2s'
  },
  cartActions: {
    padding: '30px'
  },
  continueShopping: {
    color: '#b45309',
    textDecoration: 'none',
    fontSize: '0.8rem',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    borderBottom: '2px solid #b45309'
  },
  orderSummarySection: {
    position: 'sticky',
    top: '120px'
  },
  orderSummary: {
    backgroundColor: '#fff',
    border: '1px solid #fde68a',
    padding: '40px',
    boxShadow: '0 10px 25px rgba(180, 83, 9, 0.05)'
  },
  summaryTitle: {
    fontSize: '1.2rem',
    marginBottom: '30px',
    color: '#451a03',
    fontWeight: '900',
    letterSpacing: '3px'
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '20px',
    fontSize: '0.9rem',
    color: '#78350f',
    fontWeight: '600'
  },
  divider: {
    height: '1px',
    backgroundColor: '#fde68a',
    margin: '25px 0'
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    margin: '20px 0 35px',
    fontSize: '1.2rem',
    fontWeight: '900',
    color: '#451a03'
  },
  freeShippingMessage: {
    backgroundColor: '#fffbeb',
    color: '#b45309',
    padding: '12px',
    fontSize: '0.75rem',
    fontWeight: '800',
    marginBottom: '20px',
    textAlign: 'center',
    border: '1px solid #fde68a'
  },
  checkoutButton: {
    backgroundColor: '#b45309',
    color: 'white',
    padding: '18px',
    fontSize: '0.9rem',
    fontWeight: '800',
    cursor: 'pointer',
    width: '100%',
    textTransform: 'uppercase',
    letterSpacing: '3px',
    transition: '0.3s'
  },
  emptyCartContainer: {
    backgroundColor: '#fff',
    padding: '100px 60px',
    textAlign: 'center',
    maxWidth: '800px',
    margin: '60px auto',
    border: '1px solid #fde68a'
  },
  emptyCartIcon: {
    fontSize: '4rem',
    marginBottom: '30px',
    opacity: 0.2
  },
  shopButton: {
    display: 'inline-block',
    backgroundColor: '#451a03',
    color: 'white',
    padding: '16px 40px',
    textDecoration: 'none',
    fontWeight: '800',
    marginTop: '30px',
    textTransform: 'uppercase',
    letterSpacing: '2px'
  }
};

export default Cart; 