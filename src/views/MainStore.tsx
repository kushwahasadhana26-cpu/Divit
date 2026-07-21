import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ShoppingCart, Star, ShieldAlert, SlidersHorizontal, ChevronLeft, ChevronRight, CheckCircle, RefreshCw } from 'lucide-react';
import { Product } from '../types';

interface MainStoreProps {
  products: Product[];
  searchQuery: string;
  selectedCategory: string;
  onNavigate: (view: 'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin', productId?: string) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
}

const CAROUSEL_IMAGES = [
  {
    url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=80',
    title: 'Grand Festive Sale | Up to 40% Off',
    subtitle: 'Unbeatable deals on electronics, smart devices, and high-fidelity sound.'
  },
  {
    url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80',
    title: 'Wardrobe Refresh | Modern Trends',
    subtitle: 'Classic, casual, and premium outfits designed for active styles.'
  },
  {
    url: 'https://images.unsplash.com/photo-1563013544-824ae1d704d3?auto=format&fit=crop&w=1400&q=80',
    title: 'Supercharge Your Smart Home Workspace',
    subtitle: 'Elevate your daily routines with Alexa-powered smart home devices.'
  }
];

export default function MainStore({
  products,
  searchQuery,
  selectedCategory,
  onNavigate,
  onAddToCart,
  onToggleWishlist,
  wishlistIds
}: MainStoreProps) {
  const [carouselIdx, setCarouselIdx] = useState(0);
  const maxProductPrice = products.length > 0 
    ? Math.max(...products.map(p => p.price), 1000) 
    : 1000;
  const [priceRange, setPriceRange] = useState<number>(1000);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyPrime, setOnlyPrime] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'low-high' | 'high-low' | 'rating'>('featured');
  const [brandFilter, setBrandFilter] = useState<string>('All');

  // Synchronize priceRange to maximum product price when products list changes
  useEffect(() => {
    if (products.length > 0) {
      setPriceRange(Math.ceil(Math.max(...products.map(p => p.price))));
    }
  }, [products]);

  // Carousel timer loop
  useEffect(() => {
    const interval = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handlePrevCarousel = () => {
    setCarouselIdx((prev) => (prev - 1 + CAROUSEL_IMAGES.length) % CAROUSEL_IMAGES.length);
  };

  const handleNextCarousel = () => {
    setCarouselIdx((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
  };

  // Find all unique brands for the current selection
  const brands = ['All', ...new Set(products.map(p => p.brand))];

  // Filtering Products logic
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesPrice = p.price <= priceRange;
    const matchesRating = p.rating >= minRating;
    const matchesPrime = !onlyPrime || p.primeEligible;
    const matchesBrand = brandFilter === 'All' || p.brand === brandFilter;

    return matchesSearch && matchesCategory && matchesPrice && matchesRating && matchesPrime && matchesBrand;
  });

  // Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'low-high') return a.price - b.price;
    if (sortBy === 'high-low') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // Default Featured (order of database)
  });

  return (
    <div className="bg-[#EAEDED] min-h-screen pb-12">
      {/* 1. Main Banner Carousel */}
      <div className="relative h-[220px] md:h-[350px] lg:h-[420px] overflow-hidden group">
        <div className="absolute inset-0">
          <img
            src={CAROUSEL_IMAGES[carouselIdx].url}
            alt={CAROUSEL_IMAGES[carouselIdx].title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-1000 ease-out"
          />
          {/* Transparent Gradient Overlays typical of Amazon banners */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#EAEDED] via-black/15 to-transparent"></div>
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#EAEDED]/30 to-transparent w-[100px]"></div>
          <div className="absolute inset-y-0 right-0 bg-gradient-to-l from-[#EAEDED]/30 to-transparent w-[100px]"></div>
        </div>

        {/* Banner Text overlay */}
        <div className="absolute left-6 md:left-16 top-6 md:top-14 max-w-lg text-gray-900 bg-white/75 md:bg-transparent p-4 md:p-0 rounded-lg backdrop-blur-xs md:backdrop-blur-none">
          <span className="text-[10px] md:text-xs font-bold text-amber-700 tracking-wider uppercase bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Limited Period Offer</span>
          <h1 className="text-xl md:text-3xl lg:text-4xl font-extrabold text-[#111] mt-2 leading-tight">
            {CAROUSEL_IMAGES[carouselIdx].title}
          </h1>
          <p className="text-xs md:text-sm text-gray-700 mt-2 font-medium">
            {CAROUSEL_IMAGES[carouselIdx].subtitle}
          </p>
        </div>

        {/* Carousel buttons */}
        <button
          onClick={handlePrevCarousel}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/40 hover:bg-white/80 p-2 rounded-md shadow-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-gray-800"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={handleNextCarousel}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/40 hover:bg-white/80 p-2 rounded-md shadow-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-gray-800"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* 2. Amazon Classic Promotional Bento Blocks */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 md:-mt-24 lg:-mt-36 relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Card 1: Electronics Card */}
        <div className="bg-white p-5 rounded shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-3">Up to 60% off | Electronics</h3>
            <div className="grid grid-cols-2 gap-2">
              <div onClick={() => onNavigate('detail', 'prod-1')} className="cursor-pointer group">
                <img src="https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&q=80&w=150" alt="Echo speaker" className="h-20 w-full object-contain rounded group-hover:opacity-85 transition-opacity" referrerPolicy="no-referrer" />
                <p className="text-[10px] text-gray-600 mt-1 font-semibold truncate">Smart Speakers</p>
              </div>
              <div onClick={() => onNavigate('detail', 'prod-2')} className="cursor-pointer group">
                <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=150" alt="Headphones" className="h-20 w-full object-contain rounded group-hover:opacity-85 transition-opacity" referrerPolicy="no-referrer" />
                <p className="text-[10px] text-gray-600 mt-1 font-semibold truncate">Premium Audio</p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('home')} 
            className="text-xs text-blue-600 font-bold hover:text-orange-700 hover:underline text-left mt-4"
          >
            Explore all deals
          </button>
        </div>

        {/* Card 2: Personal Care */}
        <div className="bg-white p-5 rounded shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-3">Glowing Skin Specials</h3>
            <div className="relative rounded overflow-hidden mb-2 cursor-pointer group" onClick={() => onNavigate('detail', 'prod-10')}>
              <img 
                src="https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=350" 
                alt="Organic serums" 
                className="h-[120px] w-full object-cover rounded group-hover:scale-105 transition-transform duration-300" 
                referrerPolicy="no-referrer" 
              />
              <div className="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">33% OFF</div>
            </div>
            <p className="text-xs text-gray-700 font-semibold">Organic Vitamin C Glow Serum</p>
          </div>
          <button 
            onClick={() => onNavigate('detail', 'prod-10')} 
            className="text-xs text-blue-600 font-bold hover:text-orange-700 hover:underline text-left mt-4"
          >
            Shop premium beauty
          </button>
        </div>

        {/* Card 3: Books Selection */}
        <div className="bg-white p-5 rounded shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-3">Self-Improvement Classics</h3>
            <div className="flex gap-3 items-center bg-gray-50 p-2.5 rounded mb-2">
              <img src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=150" alt="Atomic habits" className="h-[75px] w-[55px] object-cover shadow-xs" referrerPolicy="no-referrer" />
              <div>
                <p className="text-xs font-bold text-gray-800 line-clamp-2">Atomic Habits</p>
                <p className="text-[10px] text-gray-500">James Clear</p>
                <div className="flex items-center gap-0.5 text-orange-500 mt-1">
                  <Star className="h-3 w-3 fill-current" />
                  <span className="text-[10px] text-gray-700 font-bold">4.9</span>
                </div>
              </div>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('detail', 'prod-8')} 
            className="text-xs text-blue-600 font-bold hover:text-orange-700 hover:underline text-left mt-4"
          >
            Order your copy
          </button>
        </div>

        {/* Card 4: Fashion Bag */}
        <div className="bg-white p-5 rounded shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-3">Unisex Travel Backpack</h3>
            <div className="relative rounded overflow-hidden mb-2 cursor-pointer group" onClick={() => onNavigate('detail', 'prod-5')}>
              <img 
                src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=350" 
                alt="Backpack" 
                className="h-[120px] w-full object-cover rounded group-hover:scale-105 transition-transform duration-300" 
                referrerPolicy="no-referrer" 
              />
              <div className="absolute top-2 left-2 bg-[#FF9900] text-[#131921] text-[9px] font-black px-1.5 py-0.5 rounded">Prime Deal</div>
            </div>
            <p className="text-xs text-gray-700 font-semibold">Vintage Canvas & Cow Leather Bag</p>
          </div>
          <button 
            onClick={() => onNavigate('detail', 'prod-5')} 
            className="text-xs text-blue-600 font-bold hover:text-orange-700 hover:underline text-left mt-4"
          >
            Shop backpacks
          </button>
        </div>
      </div>

      {/* 3. Main Product Marketplace Section */}
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: FILTERS (4 cols on large, full on small) */}
        <div className="lg:col-span-3 bg-white p-5 rounded border border-gray-200 self-start">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-gray-500" /> Filters
            </h4>
            <button 
              onClick={() => {
                setPriceRange(1000);
                setMinRating(0);
                setOnlyPrime(false);
                setBrandFilter('All');
              }}
              className="text-[11px] text-blue-600 font-semibold hover:underline"
            >
              Clear All
            </button>
          </div>

          {/* Search Scope details */}
          {(searchQuery || selectedCategory !== 'All') && (
            <div className="mb-4 bg-orange-50/50 p-2.5 rounded border border-orange-100 text-[11px] text-gray-700">
              <p className="font-bold">Active Search Context:</p>
              {searchQuery && <p className="mt-0.5">Keyword: <strong className="text-amber-800">"{searchQuery}"</strong></p>}
              {selectedCategory !== 'All' && <p>Category: <strong className="text-amber-800">{selectedCategory}</strong></p>}
            </div>
          )}

          {/* Price Range Filter */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-800 mb-2">
              Max Price: <span className="text-orange-600 font-extrabold">₹{priceRange}</span>
            </label>
            <input
              type="range"
              min="5"
              max={Math.ceil(maxProductPrice)}
              step={maxProductPrice > 10000 ? 500 : (maxProductPrice > 1000 ? 50 : 5)}
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#E77600]"
            />
            <div className="flex justify-between text-[10px] text-gray-500 mt-1 font-bold">
              <span>₹5</span>
              <span>₹{Math.ceil(maxProductPrice / 2)}</span>
              <span>₹{Math.ceil(maxProductPrice)}+</span>
            </div>
          </div>

          {/* Brand Filter */}
          <div className="mb-6">
            <h5 className="text-xs font-bold text-gray-800 mb-2">Filter by Brand</h5>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="w-full text-xs border border-gray-300 rounded px-2.5 py-1.5 bg-white outline-none focus:border-amber-500"
            >
              {brands.map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          {/* Rating Filter */}
          <div className="mb-6">
            <h5 className="text-xs font-bold text-gray-800 mb-2">Customer Reviews</h5>
            <div className="space-y-1.5">
              {[4, 3, 2, 1].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setMinRating(rating)}
                  className={`flex items-center gap-1.5 text-xs text-gray-700 hover:text-[#E77600] w-full text-left font-medium ${
                    minRating === rating ? 'text-[#E77600] font-bold' : ''
                  }`}
                >
                  <div className="flex text-orange-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rating ? 'fill-current text-orange-400' : 'text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span>& Up</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prime Filter */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="primeCheck"
              checked={onlyPrime}
              onChange={(e) => setOnlyPrime(e.target.checked)}
              className="rounded text-amber-600 focus:ring-amber-500 border-gray-300 cursor-pointer h-4 w-4"
            />
            <label htmlFor="primeCheck" className="text-xs text-gray-800 font-semibold cursor-pointer flex items-center gap-1 select-none">
              <CheckCircle className="h-4 w-4 text-[#FF9900]" /> Only Show Prime Delivery
            </label>
          </div>

        </div>

        {/* RIGHT COLUMN: PRODUCT GRID (9 cols on large) */}
        <div className="lg:col-span-9 flex flex-col gap-4">
          
          {/* Grid control bar */}
          <div className="bg-white p-3 rounded border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-600">
            <div>
              Showing <span className="font-bold text-gray-900">{sortedProducts.length}</span> results
              {searchQuery && <span> for "<span className="font-bold text-gray-900">{searchQuery}</span>"</span>}
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded px-2.5 py-1 bg-white outline-none cursor-pointer focus:border-[#E77600]"
              >
                <option value="featured">Featured</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="rating">Avg. Customer Review</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedProducts.map((p) => {
                const discount = p.originalPrice 
                  ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) 
                  : 0;
                
                const isWishlisted = wishlistIds.includes(p.id);

                return (
                  <motion.div
                    key={p.id}
                    layout
                    className="bg-white rounded border border-gray-200 hover:shadow-md transition-shadow flex flex-col relative group overflow-hidden"
                  >
                    {/* Wishlist Heart Icon overlay */}
                    <button
                      onClick={() => onToggleWishlist(p)}
                      className="absolute top-3.5 right-3.5 z-10 bg-white/80 hover:bg-white text-gray-400 hover:text-red-500 rounded-full p-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Heart className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>

                    {/* Product Image click to view */}
                    <div 
                      onClick={() => onNavigate('detail', p.id)}
                      className="h-44 w-full p-4 flex items-center justify-center bg-gray-50/50 cursor-pointer overflow-hidden"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Card Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        {/* Brand and Category badge */}
                        <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-gray-400">
                          <span>{p.brand}</span>
                          <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">{p.category}</span>
                        </div>

                        {/* Title Clickable */}
                        <h4 
                          onClick={() => onNavigate('detail', p.id)}
                          className="text-xs font-bold text-gray-800 line-clamp-2 hover:text-orange-700 cursor-pointer transition-colors pt-1"
                        >
                          {p.title}
                        </h4>

                        {/* Ratings */}
                        <div className="flex items-center gap-1 text-xs">
                          <div className="flex text-orange-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < Math.floor(p.rating) ? 'fill-current text-orange-400' : 'text-gray-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-blue-600 font-semibold hover:underline hover:text-orange-700 cursor-pointer">
                            {p.reviewsCount.toLocaleString()}
                          </span>
                        </div>

                        {/* Pricing block */}
                        <div className="pt-2 flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-base font-extrabold text-[#111]">₹{p.price.toFixed(2)}</span>
                          {p.originalPrice && (
                            <>
                              <span className="text-xs text-gray-400 line-through">₹{p.originalPrice.toFixed(2)}</span>
                              <span className="text-xs font-bold text-green-700">({discount}% off)</span>
                            </>
                          )}
                        </div>

                        {/* Prime eligibility badge */}
                        {p.primeEligible && (
                          <div className="flex items-center gap-1 pt-1">
                            <span className="bg-[#FF9900] text-[#131921] text-[8px] font-black px-1 rounded uppercase">Prime</span>
                            <span className="text-[9px] text-gray-500 font-bold">FREE Delivery</span>
                          </div>
                        )}
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => onAddToCart(p)}
                        className="mt-4 w-full rounded bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 py-1.5 text-xs font-semibold shadow-xs hover:border-[#F0C14B] border border-[#F0C14B] transition-colors flex items-center justify-center gap-1 cursor-pointer active:scale-98"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white text-center py-16 px-4 rounded border border-gray-200">
              <ShieldAlert className="h-10 w-10 text-orange-500 mx-auto mb-3" />
              <h3 className="font-bold text-gray-900 text-base">No Matching Products Found</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                We couldn't find anything matching your filters or search keywords. Try refining your parameters or clear the query.
              </p>
              <button
                onClick={() => {
                  setPriceRange(1000);
                  setMinRating(0);
                  setOnlyPrime(false);
                  setBrandFilter('All');
                }}
                className="mt-4 rounded bg-[#FFD814] hover:bg-[#F7CA00] border border-[#F0C14B] px-5 py-2 text-xs font-semibold text-gray-900"
              >
                Reset All Filters
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
