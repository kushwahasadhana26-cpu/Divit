import React, { useState, useEffect } from 'react';
import { ChevronLeft, Star, ShoppingCart, ShieldCheck, Heart, User, Sparkles, CheckCircle, Plus, AlertCircle, Sparkle } from 'lucide-react';
import { Product, Review } from '../types';
import { reviewsService, productsService } from '../services/firebase';

interface ProductDetailProps {
  productId: string;
  onNavigate: (view: 'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin', productId?: string) => void;
  onAddToCart: (product: Product, quantity: number, selectedColor?: string, selectedSize?: string) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
  currentUser: any;
}

export default function ProductDetail({
  productId,
  onNavigate,
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  currentUser
}: ProductDetailProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImg, setActiveImg] = useState('');
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  
  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Fetch product & reviews details
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const allProds = await productsService.getProducts();
        const found = allProds.find(p => p.id === productId);
        if (found) {
          setProduct(found);
          setActiveImg(found.image);
          if (found.colors && found.colors.length > 0) setSelectedColor(found.colors[0]);
          if (found.sizes && found.sizes.length > 0) setSelectedSize(found.sizes[0]);

          const revs = await reviewsService.getReviews(productId);
          setReviews(revs);
        }
      } catch (err) {
        console.error("Error fetching product details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E77600]"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center bg-white border rounded my-8 shadow-xs">
        <AlertCircle className="h-12 w-12 text-orange-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-gray-900">Product Not Found</h3>
        <p className="text-xs text-gray-500 mt-1">The requested product does not exist or has been removed.</p>
        <button
          onClick={() => onNavigate('home')}
          className="mt-4 px-4 py-2 bg-[#FFD814] hover:bg-[#F7CA00] rounded text-xs font-bold text-gray-900"
        >
          Back to Storefront
        </button>
      </div>
    );
  }

  const discount = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const isWishlisted = wishlistIds.includes(product.id);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);

    if (!reviewComment.trim()) {
      setReviewError("Please write a text comment.");
      return;
    }

    setReviewSubmitLoading(true);

    try {
      const author = currentUser?.displayName || "Verified Customer";
      const newRev = await reviewsService.addReview({
        productId: product.id,
        userName: author,
        rating: reviewRating,
        comment: reviewComment,
        verifiedPurchase: true
      });

      setReviews(prev => [newRev, ...prev]);
      setReviewComment('');
      setReviewSuccess(true);
      
      // Update local rating summary
      const updatedRevs = [...reviews, newRev];
      const sum = updatedRevs.reduce((acc, r) => acc + r.rating, 0);
      const avg = parseFloat((sum / updatedRevs.length).toFixed(1));
      
      // Update in local state product card
      setProduct(prev => prev ? { ...prev, rating: avg, reviewsCount: updatedRevs.length } : null);
      
      // Update in products database async
      await productsService.updateProduct(product.id, {
        rating: avg,
        reviewsCount: updatedRevs.length
      });

    } catch (err: any) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  // Custom stars breakout calculations
  const totalReviews = reviews.length;
  const ratingBreakout = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    const rounded = Math.round(r.rating) as 1|2|3|4|5;
    if (ratingBreakout[rounded] !== undefined) {
      ratingBreakout[rounded]++;
    }
  });

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Sub-header Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2 text-xs text-gray-500 border-b border-gray-100">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-700 hover:underline">
          Store
        </button>
        <span>&rsaquo;</span>
        <span className="text-gray-400 capitalize">{product.category}</span>
        <span>&rsaquo;</span>
        <span className="font-bold text-gray-700 truncate max-w-xs">{product.brand}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* COLUMN 1: IMAGES GALLERY (5 cols) */}
        <div className="lg:col-span-5 flex flex-col md:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex md:flex-col gap-2 order-2 md:order-1 overflow-x-auto">
            {[product.image, ...(product.additionalImages || [])].map((imgUrl, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(imgUrl)}
                className={`h-16 w-16 p-1 bg-white border rounded shrink-0 flex items-center justify-center overflow-hidden transition-all ${
                  activeImg === imgUrl ? 'border-amber-500 ring-1 ring-amber-500' : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                <img src={imgUrl} alt="Product thumbnail" className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>

          {/* Main active image */}
          <div className="flex-1 h-96 border border-gray-200 rounded-lg p-6 bg-gray-50/20 flex items-center justify-center order-1 md:order-2 overflow-hidden">
            <img
              src={activeImg}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>

        {/* COLUMN 2: DESCRIPTION & CONFIGURATOR (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div>
            <span className="text-xs text-blue-600 font-bold hover:underline hover:text-orange-700 cursor-pointer">
              Brand: {product.brand}
            </span>
            <h1 className="text-lg md:text-xl font-bold text-gray-900 mt-1 leading-snug">
              {product.title}
            </h1>
          </div>

          {/* Ratings Summary Row */}
          <div className="flex items-center gap-1.5 pb-2 border-b border-gray-100">
            <div className="flex text-orange-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(product.rating) ? 'fill-current text-orange-400' : 'text-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-gray-800">{product.rating} out of 5</span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer">
              {product.reviewsCount.toLocaleString()} ratings
            </span>
          </div>

          {/* Price Block */}
          <div className="py-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-[#111]">₹{product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xs text-gray-400 line-through">M.R.P.: ₹{product.originalPrice.toFixed(2)}</span>
                  <span className="text-xs font-bold text-green-700">({discount}% off)</span>
                </>
              )}
            </div>
            <p className="text-[10px] text-gray-500 mt-0.5">Inclusive of all taxes</p>
          </div>

          {/* Colors Selection */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-700">Color: <span className="font-semibold text-gray-600">{selectedColor}</span></p>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {product.colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`border text-xs px-3 py-1 rounded transition-all font-medium ${
                      selectedColor === color
                        ? 'border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500'
                        : 'border-gray-200 hover:border-gray-400 text-gray-700 bg-white'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-700">Size: <span className="font-semibold text-gray-600">{selectedSize}</span></p>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`border text-xs px-3 py-1 rounded transition-all font-medium ${
                      selectedSize === size
                        ? 'border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500'
                        : 'border-gray-200 hover:border-gray-400 text-gray-700 bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Specifications Bullet list */}
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">Technical Details</h4>
            <div className="bg-gray-50 rounded border border-gray-150 overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {product.specs.map((spec, i) => (
                    <tr key={i} className="border-b border-gray-250/40 last:border-0">
                      <td className="px-3 py-2 bg-gray-100 font-bold text-gray-700 w-1/3 border-r border-gray-250/40">{spec.name}</td>
                      <td className="px-3 py-2 text-gray-800">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-gray-100 text-xs text-gray-700 space-y-2">
            <h4 className="font-bold text-gray-900 uppercase tracking-wider">About this item</h4>
            <p className="leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>
        </div>

        {/* COLUMN 3: RIGHT BUY BOX (3 cols) */}
        <div className="lg:col-span-3">
          <div className="border border-gray-200 rounded-lg p-5 bg-white space-y-4">
            
            {/* Price again */}
            <div>
              <span className="text-xl font-extrabold text-[#111]">₹{product.price.toFixed(2)}</span>
              {product.primeEligible && (
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="bg-[#FF9900] text-[#131921] text-[8px] font-black px-1 rounded uppercase">Prime</span>
                  <span className="text-xs text-gray-500 font-bold">FREE Delivery</span>
                </div>
              )}
            </div>

            {/* Stock status */}
            <div>
              {product.stock > 0 ? (
                <>
                  <p className="text-sm font-bold text-green-700">In Stock</p>
                  <p className="text-xs text-gray-500 mt-0.5">Secure transaction. Fulfilled by Amazon.</p>
                </>
              ) : (
                <p className="text-sm font-bold text-red-700">Currently Unavailable</p>
              )}
            </div>

            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                <span>Quantity:</span>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 bg-gray-50 outline-none cursor-pointer focus:border-amber-500"
                >
                  {Array.from({ length: Math.min(10, product.stock) }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Buy Box Actions */}
            {product.stock > 0 && (
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => onAddToCart(product, quantity, selectedColor, selectedSize)}
                  className="w-full rounded bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 py-2 text-xs font-semibold shadow-xs hover:border-[#F0C14B] border border-[#F0C14B] transition-colors flex items-center justify-center gap-1 cursor-pointer active:scale-98"
                >
                  <ShoppingCart className="h-4 w-4" /> Add to Cart
                </button>
                <button
                  onClick={() => {
                    onAddToCart(product, quantity, selectedColor, selectedSize);
                    onNavigate('cart');
                  }}
                  className="w-full rounded bg-[#FFA41C] hover:bg-[#F29611] text-gray-900 py-2 text-xs font-semibold shadow-xs hover:border-[#E58A00] border border-[#E58A00] transition-colors flex items-center justify-center gap-1 cursor-pointer active:scale-98"
                >
                  Buy Now
                </button>
              </div>
            )}

            {/* Wishlist quick toggle */}
            <button
              onClick={() => onToggleWishlist(product)}
              className="w-full rounded-md border border-gray-300 hover:bg-gray-50 bg-white py-1.5 text-xs font-medium text-gray-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Heart className={`h-4 w-4 text-gray-400 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              {isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            </button>

            {/* Secure Badges */}
            <div className="border-t border-gray-100 pt-4 text-[11px] text-gray-500 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#128C7E] shrink-0" />
                <span>PCI Security Secure Transaction</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkle className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Original Brands Guaranteed</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* REVIEWS SECTION */}
      <div className="max-w-7xl mx-auto px-4 py-12 border-t border-gray-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Review summary breakout (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <h3 className="text-base font-bold text-gray-900">Customer Reviews</h3>
          
          <div className="flex items-center gap-2">
            <div className="flex text-orange-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < Math.floor(product.rating) ? 'fill-current text-orange-400' : 'text-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-gray-900">{product.rating} out of 5</span>
          </div>
          <p className="text-xs text-gray-500">{totalReviews} global ratings</p>

          {/* Breakout visual bars */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = ratingBreakout[rating as 1|2|3|4|5] || 0;
              const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
              return (
                <div key={rating} className="flex items-center gap-3 text-xs">
                  <span className="w-10 font-medium text-blue-600 hover:underline cursor-pointer">{rating} star</span>
                  <div className="flex-1 h-4 bg-gray-100 rounded overflow-hidden border border-gray-200">
                    <div 
                      className="bg-orange-400 h-full rounded-r"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                  <span className="w-8 text-right text-gray-500 font-semibold">{pct}%</span>
                </div>
              );
            })}
          </div>

          {/* Add a Review Form */}
          <div className="pt-6 border-t border-gray-100 space-y-3">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Review this product</h4>
            <p className="text-xs text-gray-500">Share your thoughts with other customers</p>
            
            {reviewSuccess ? (
              <div className="p-3 bg-green-50 border border-green-200 rounded text-xs text-green-700 flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>Your review has been published successfully!</span>
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-3">
                {reviewError && (
                  <p className="text-xs text-red-600 font-semibold">{reviewError}</p>
                )}
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Your Rating</label>
                  <div className="flex gap-1 text-gray-300">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewRating(num)}
                        className="cursor-pointer hover:scale-110 transition-transform"
                      >
                        <Star 
                          className={`h-6 w-6 ${
                            num <= reviewRating ? 'text-orange-400 fill-current' : 'text-gray-300'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Write your review</label>
                  <textarea
                    required
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="What did you like or dislike? How was the performance?"
                    className="w-full text-xs border border-gray-300 rounded p-2 outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitLoading}
                  className="rounded border border-gray-300 bg-white hover:bg-gray-50 px-4 py-1.5 text-xs font-medium text-gray-700 transition-colors shadow-xs"
                >
                  {reviewSubmitLoading ? 'Submitting...' : 'Write a customer review'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Reviews List (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">Top reviews from India</h3>
          
          {reviews.length > 0 ? (
            <div className="space-y-6 divide-y divide-gray-100">
              {reviews.map((rev, i) => (
                <div key={rev.id} className={`pt-4 ${i === 0 ? 'pt-0' : ''}`}>
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-gray-700">{rev.userName}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex text-orange-400">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star
                          key={j}
                          className={`h-3 w-3 ${
                            j < rev.rating ? 'fill-current text-orange-400' : 'text-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-gray-800">Verified Purchase</span>
                  </div>

                  <p className="text-[10px] text-gray-400 mt-0.5">Reviewed on {rev.date}</p>
                  
                  <p className="text-xs text-gray-700 leading-relaxed mt-2.5 whitespace-pre-line">{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-500 py-6">No customer reviews yet. Be the first to review this product!</p>
          )}
        </div>

      </div>

    </div>
  );
}
