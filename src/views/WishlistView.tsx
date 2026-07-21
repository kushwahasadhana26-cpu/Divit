import React from 'react';
import { Heart, ShoppingCart, Trash2, ShieldAlert } from 'lucide-react';
import { Product } from '../types';

interface WishlistViewProps {
  wishlistItems: Product[];
  onRemoveFromWishlist: (product: Product) => void;
  onAddToCartAndRemoveFromWishlist: (product: Product) => void;
  onClearWishlist?: () => void;
  onNavigate: (view: 'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin', productId?: string) => void;
}

export default function WishlistView({
  wishlistItems,
  onRemoveFromWishlist,
  onAddToCartAndRemoveFromWishlist,
  onClearWishlist,
  onNavigate
}: WishlistViewProps) {
  return (
    <div className="bg-[#EAEDED] min-h-screen pb-16 pt-6">
      <div className="max-w-4xl mx-auto px-4">
        
        <div className="bg-white p-6 rounded shadow-xs border border-gray-200">
          <div className="border-b border-gray-100 pb-3 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Heart className="h-6 w-6 text-red-500 fill-red-500" /> Your Wishlist
            </h1>
            {wishlistItems.length > 0 && onClearWishlist && (
              <button
                onClick={onClearWishlist}
                className="text-xs text-red-600 hover:text-red-800 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded hover:bg-red-50 border border-transparent hover:border-red-150 transition-all cursor-pointer self-start sm:self-center"
              >
                <Trash2 className="h-4 w-4" /> Clear All Wishlist Items
              </button>
            )}
          </div>

          {wishlistItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wishlistItems.map((product) => {
                const discount = product.originalPrice 
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
                  : 0;

                return (
                  <div 
                    key={product.id}
                    className="border border-gray-200 rounded p-4 flex gap-4 bg-white hover:shadow-xs transition-shadow relative group"
                  >
                    {/* Image */}
                    <div 
                      onClick={() => onNavigate('detail', product.id)}
                      className="h-24 w-24 border border-gray-100 rounded p-2 bg-gray-50 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <img src={product.image} alt={product.title} className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" />
                    </div>

                    {/* Content Details */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <h4 
                          onClick={() => onNavigate('detail', product.id)}
                          className="text-xs font-bold text-gray-800 hover:text-orange-700 cursor-pointer line-clamp-2"
                        >
                          {product.title}
                        </h4>
                        
                        <div className="flex items-baseline gap-1.5 pt-1.5">
                          <span className="text-sm font-extrabold text-[#111]">₹{product.price.toFixed(2)}</span>
                          {product.originalPrice && (
                            <span className="text-[10px] text-gray-400 line-through">₹{product.originalPrice.toFixed(2)}</span>
                          )}
                        </div>
                        {discount > 0 && (
                          <p className="text-[10px] text-green-700 font-bold">Discount: {discount}% OFF</p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-3 pt-3 mt-2 border-t border-dashed border-gray-100">
                        <button
                          onClick={() => onAddToCartAndRemoveFromWishlist(product)}
                          className="rounded bg-[#FFD814] hover:bg-[#F7CA00] border border-[#F0C14B] px-3 py-1.5 text-[10px] font-bold text-gray-900 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" /> Move to Cart
                        </button>

                        <button
                          onClick={() => onRemoveFromWishlist(product)}
                          className="text-[10px] text-red-600 hover:underline font-bold flex items-center gap-0.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <Heart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-800">Your Wishlist is empty</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                Keep track of items you love. Click the heart icon on any product page to save them here.
              </p>
              <button
                onClick={() => onNavigate('home')}
                className="mt-6 rounded bg-[#FFD814] hover:bg-[#F7CA00] border border-[#F0C14B] px-6 py-2 text-xs font-semibold text-gray-900 shadow-xs"
              >
                Find Products to Save
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
