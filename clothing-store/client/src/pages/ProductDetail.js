import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { productService, cartService, wishlistService, reviewService } from '../services/api';
import { useAuth } from '../services/authContext';
import '../styles/ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const { isLoggedIn, refreshCartCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  
  // Image gallery state
  const [productImages, setProductImages] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  
  // Check if the URL has a review parameter
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const showForm = queryParams.get('review') === 'true';
    if (showForm) {
      setShowReviewForm(true);
    }
  }, [location.search]);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    if (isLoggedIn) {
      checkCanReview();
    }
  }, [id, isLoggedIn]);
  
  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productService.getProductById(id);
      setProduct(response.data);
      
      // Process product images
      let images = [];
      if (Array.isArray(response.data.images) && response.data.images.length > 0) {
        images = response.data.images.filter(url => url && url.trim() !== '');
      } else if (typeof response.data.images === 'string' && response.data.images.trim() !== '') {
        if (response.data.images.includes(',')) {
          images = response.data.images.split(',')
            .map(url => url.trim())
            .filter(url => url !== '');
        } else {
          images = [response.data.images.trim()];
        }
      }
      
      images = images.map(url => {
        if (!url.startsWith('http')) {
          return url.startsWith('/') ? `${process.env.REACT_APP_API_URL || ''}${url}` : `/${url}`;
        }
        return url;
      });
      
      if (images.length === 0) {
        images = ['https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'];
      }
      
      setProductImages(images);
      setSelectedImageIndex(0);
      
      if (response.data.variants && response.data.variants.length > 0) {
        setSelectedVariant(response.data.variants[0]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching product:', error);
      setError('Failed to load product details.');
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      setLoadingReviews(true);
      const response = await reviewService.getProductReviews(id);
      setReviews(response.data || []);
      setLoadingReviews(false);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
      setLoadingReviews(false);
    }
  };

  const checkCanReview = async () => {
    try {
      const result = await reviewService.checkCanReview(id);
      setCanReview(result.canReview);
    } catch (error) {
      console.error('Error checking if user can review:', error);
      setCanReview(false);
    }
  };
  
  const handleVariantSelect = (variant) => {
    setSelectedVariant(variant);
  };
  
  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= (selectedVariant?.stock || 10)) {
      setQuantity(value);
    }
  };
  
  const addToCart = async () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    
    if (!selectedVariant) {
      alert('Please select a product variant');
      return;
    }
    
    try {
      setAddingToCart(true);
      await cartService.addToCart(selectedVariant.id, quantity);
      alert('Product added to cart!');
      // Update cart count in header
      refreshCartCount();
      setAddingToCart(false);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add product to cart. ' + (error.response?.data?.message || error.message));
      setAddingToCart(false);
    }
  };
  
  const addToWishlist = async () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    
    try {
      setAddingToWishlist(true);
      await wishlistService.addToWishlist(product.id);
      alert('Product added to wishlist!');
      setAddingToWishlist(false);
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      alert('Failed to add product to wishlist: ' + (error.response?.data?.message || error.message));
      setAddingToWishlist(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (reviewRating < 1 || reviewRating > 5) {
      setReviewError('Rating must be between 1 and 5');
      return;
    }
    if (!reviewComment.trim()) {
      setReviewError('Please enter a review comment');
      return;
    }
    
    try {
      setSubmittingReview(true);
      const reviewData = {
        productId: id,
        rating: reviewRating,
        comment: reviewComment
      };
      await reviewService.createReview(reviewData);
      fetchReviews();
      setReviewRating(5);
      setReviewComment('');
      setShowReviewForm(false);
      setSubmittingReview(false);
      checkCanReview();
      alert('Thank you for your review!');
    } catch (error) {
      console.error('Error submitting review:', error);
      setReviewError(error.response?.data?.message || 'Failed to submit review. Please try again.');
      setSubmittingReview(false);
    }
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    return (
      <div className="review-stars">
        {[...Array(fullStars)].map((_, i) => <span key={`f-${i}`}>★</span>)}
        {halfStar && <span>★</span>}
        {[...Array(emptyStars)].map((_, i) => <span key={`e-${i}`} style={{opacity: 0.3}}>★</span>)}
      </div>
    );
  };
  
  if (loading) return <div className="loading-message">INITIALIZING_DATA...</div>;
  if (error) return <div className="error-message">CRITICAL_ERROR: {error}</div>;
  if (!product) return <div className="error-message">TARGET_NOT_FOUND</div>;
  
  return (
    <div className="product-detail-page">
      <div className="breadcrumbs">
        <span onClick={() => navigate('/')} className="breadcrumb-item">ROOT</span>
        <span className="breadcrumb-separator">//</span>
        <span onClick={() => navigate('/products')} className="breadcrumb-item">DATA_INDEX</span>
        <span className="breadcrumb-separator">//</span>
        <span className="breadcrumb-active">{product.name}</span>
      </div>
      
      <div className="product-detail-container">
        <div className="image-section">
          <div className="main-image-wrapper">
            <img 
              src={productImages[selectedImageIndex]} 
              alt={product.name} 
              className="main-product-image" 
              onError={(e) => {
                e.target.onerror = null; 
                e.target.src='https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80';
              }}
            />
            
            {productImages.length > 1 && (
              <>
                <button className="image-nav-button left" onClick={() => setSelectedImageIndex((i) => i === 0 ? productImages.length - 1 : i - 1)}>&#10094;</button>
                <button className="image-nav-button right" onClick={() => setSelectedImageIndex((i) => i === productImages.length - 1 ? 0 : i + 1)}>&#10095;</button>
              </>
            )}
          </div>
          
          {productImages.length > 1 && (
            <div className="thumbnail-container">
              {productImages.map((img, index) => (
                <div key={index} className={`thumbnail ${selectedImageIndex === index ? 'active' : ''}`} onClick={() => setSelectedImageIndex(index)}>
                  <img src={img} alt="view" className="thumbnail-img" />
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="info-section">
          <h1 className="product-name">{product.name}</h1>
          
          {selectedVariant && (
            <div className="price-stock-row">
              <span className="detail-price">${selectedVariant.price}</span>
              <div className="stock-indicator">
                {selectedVariant.stock > 0 ? `LINK_STABLE (${selectedVariant.stock} UNITS)` : 'LINK_OFFLINE'}
              </div>
            </div>
          )}
          
          <div className="description-box">{product.description}</div>
          
          <div className="section-divider"></div>
          
          <h3 className="options-title">SPEC_CONFIG</h3>
          <div className="variant-selector">
            {product.variants?.map((v) => (
              <div key={v.id} className={`variant-option ${selectedVariant?.id === v.id ? 'selected' : ''}`} onClick={() => handleVariantSelect(v)}>
                <span className="variant-label">COLOR / SIZE</span>
                <span className="variant-val">{v.color} / {v.size}</span>
                <div style={{marginTop: '10px', color: '#ff7b00', fontWeight: '800'}}>${v.price}</div>
              </div>
            ))}
          </div>
          
          <div className="purchase-controls">
            <div className="qty-selector">
              <span className="variant-label">QUANTITY</span>
              <button className="qty-btn" onClick={() => quantity > 1 && setQuantity(quantity - 1)}>-</button>
              <input type="number" readOnly value={quantity} className="qty-input" />
              <button className="qty-btn" onClick={() => quantity < (selectedVariant?.stock || 10) && setQuantity(quantity + 1)}>+</button>
            </div>
            
            <div className="action-btns">
              <button className="cart-main-btn" onClick={addToCart} disabled={addingToCart || !selectedVariant || selectedVariant.stock <= 0}>
                {addingToCart ? 'UPLOADING...' : 'INITIALIZE_PURCHASE'}
              </button>
              <button className="wishlist-side-btn" onClick={addToWishlist} disabled={addingToWishlist}>
                {addingToWishlist ? '...' : 'SECURE_FOR_LATER'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="reviews-section">
        <div className="reviews-header">
          <h2 className="reviews-title">USER_FEEDBACK</h2>
          {isLoggedIn && canReview && !showReviewForm && (
            <button className="write-review-btn" onClick={() => setShowReviewForm(true)}>SUBMIT_DATA</button>
          )}
        </div>
        
        {showReviewForm && (
          <div className="review-form-box">
            <h3 className="form-title">TRANSMIT_REVIEW</h3>
            <form onSubmit={handleSubmitReview}>
              <div className="review-field">
                <label className="field-label">RATING_LEVEL</label>
                <div style={{display: 'flex', gap: '10px', fontSize: '2rem'}}>
                  {[1,2,3,4,5].map(s => (
                    <span key={s} onClick={() => setReviewRating(s)} style={{cursor: 'pointer', color: s <= reviewRating ? '#ff7b00' : '#333'}}>★</span>
                  ))}
                </div>
              </div>
              <div className="review-field">
                <label className="field-label">MESSAGE_BODY</label>
                <textarea className="cyber-textarea" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} rows="5" required />
              </div>
              <button type="submit" className="review-submit-btn" disabled={submittingReview}>ENCODE_AND_SEND</button>
            </form>
          </div>
        )}
        
        {loadingReviews ? <div>SCANNING_REVIEWS...</div> : reviews.length === 0 ? <div className="review-text">NO_RECORDS_FOUND</div> : (
          <div className="reviews-list">
            {reviews.map(r => (
              <div key={r.id} className="review-card">
                <div className="review-meta">
                  <span className="reviewer-name">{r.user?.first_name} {r.user?.last_name?.charAt(0)}.</span>
                  <span className="review-timestamp">{new Date(r.created_at).toISOString().split('T')[0]}</span>
                </div>
                {renderStars(r.rating)}
                <div className="review-text">{r.comment}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail; 