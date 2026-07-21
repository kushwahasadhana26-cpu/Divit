import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Search, MapPin, Heart, ShoppingCart, User as UserIcon, LogOut, Package, Shield, Sparkles, ChevronDown } from 'lucide-react';
import { User, Product } from '../types';

interface NavbarProps {
  currentUser: User | null;
  cartCount: number;
  wishlistCount: number;
  activeView: string;
  onNavigate: (view: 'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin', productId?: string) => void;
  onSearch: (query: string, category: string) => void;
  onSignOut: () => void;
  products: Product[];
}

export default function Navbar({
  currentUser,
  cartCount,
  wishlistCount,
  activeView,
  onNavigate,
  onSearch,
  onSignOut,
  products
}: NavbarProps) {
  const [searchVal, setSearchVal] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Filter categories available
  const categories = ['All', 'Electronics', 'Fashion', 'Home & Kitchen', 'Books & Media', 'Beauty & Personal Care'];

  // Handle autocomplete matching
  useEffect(() => {
    if (searchVal.trim().length >= 2) {
      const match = products.filter(p => {
        const titleMatch = p.title.toLowerCase().includes(searchVal.toLowerCase());
        const catMatch = selectedCat === 'All' || p.category === selectedCat;
        return titleMatch && catMatch;
      }).slice(0, 5);
      setSuggestions(match);
    } else {
      setSuggestions([]);
    }
  }, [searchVal, selectedCat, products]);

  // Click outside suggestions closer
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    onSearch(searchVal, selectedCat);
    onNavigate('home');
  };

  const selectSuggestion = (prod: Product) => {
    setSearchVal(prod.title);
    setShowSuggestions(false);
    onNavigate('detail', prod.id);
  };

  return (
    <header className="sticky top-0 z-40 w-full flex flex-col">
      {/* Top Main Nav */}
      <div className="bg-[#131921] text-white px-4 py-2 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => {
            setSearchVal('');
            onSearch('', 'All');
            onNavigate('home');
          }}
          className="flex items-center gap-1 cursor-pointer hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded"
        >
          <ShoppingBag className="h-6 w-6 text-[#FF9900]" />
          <span className="text-lg font-black tracking-tight select-none">
            amazon<span className="text-[#FF9900]">.</span>in
          </span>
        </div>

        {/* Deliver To Location */}
        <div className="hidden md:flex items-center gap-1.5 cursor-pointer hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded">
          <MapPin className="h-5 w-5 text-gray-300 mt-2" />
          <div className="flex flex-col text-xs leading-none">
            <span className="text-gray-400 font-normal">Deliver to</span>
            <span className="font-bold text-sm text-gray-100">{currentUser?.address?.city || 'Mumbai 400001'}</span>
          </div>
        </div>

        {/* Real Interactive Search Bar */}
        <form 
          onSubmit={handleSearchSubmit}
          className="flex-1 relative max-w-2xl flex items-center h-10 rounded-md overflow-visible bg-white"
        >
          <div className="relative h-full flex items-center">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="h-full bg-gray-100 border-r border-gray-300 hover:bg-gray-200 text-gray-700 text-xs px-3 rounded-l-md outline-none cursor-pointer leading-tight transition-all"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Search Amazon.in"
            value={searchVal}
            onChange={(e) => {
              setSearchVal(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            className="flex-1 px-3 py-1.5 text-sm text-gray-900 outline-none h-full"
          />

          <button
            type="submit"
            className="bg-[#FEB069] hover:bg-[#F2A154] h-full px-6 rounded-r-md flex items-center justify-center transition-all cursor-pointer"
          >
            <Search className="h-5 w-5 text-[#111111]" />
          </button>

          {/* Search Autocomplete Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div 
              ref={suggestionsRef}
              className="absolute left-0 right-0 top-11 bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden z-50 text-gray-800"
            >
              {suggestions.map(prod => (
                <div
                  key={prod.id}
                  onClick={() => selectSuggestion(prod)}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 transition-colors"
                >
                  <Search className="h-3.5 w-3.5 text-gray-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{prod.title}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-bold">{prod.category} • ₹{prod.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Flag Mock & Language */}
        <div className="hidden lg:flex items-center gap-1 cursor-default hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded">
          <span className="text-sm">🇮🇳</span>
          <span className="text-xs font-bold text-gray-100">EN</span>
          <ChevronDown className="h-3 w-3 text-gray-400" />
        </div>

        {/* Customer Accounts and signout */}
        <div className="relative group flex items-center cursor-pointer hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded">
          <div className="flex flex-col text-xs leading-none">
            <span className="text-gray-400">Hello, {currentUser?.displayName?.split(' ')[0] || 'Sign In'}</span>
            <span className="font-bold text-sm flex items-center gap-0.5 mt-0.5">
              Account & Lists <ChevronDown className="h-3 w-3" />
            </span>
          </div>

          {/* Account Dropdown */}
          <div className="absolute right-0 top-full mt-1 hidden group-hover:block bg-white text-gray-800 rounded shadow-md border border-gray-200 py-3 px-4 w-52 z-50">
            <p className="text-xs font-bold border-b border-gray-100 pb-2 mb-2 text-gray-900">Your Account</p>
            <div className="space-y-1.5 flex flex-col text-xs font-medium">
              <button 
                onClick={() => onNavigate('orders')}
                className="hover:text-amber-600 text-left w-full py-1 flex items-center gap-1.5"
              >
                <Package className="h-3.5 w-3.5" /> Your Orders
              </button>
              <button 
                onClick={() => onNavigate('wishlist')}
                className="hover:text-amber-600 text-left w-full py-1 flex items-center gap-1.5"
              >
                <Heart className="h-3.5 w-3.5" /> Your Wishlist
              </button>
              {currentUser?.role === 'admin' && (
                <button 
                  onClick={() => onNavigate('admin')}
                  className="hover:text-amber-600 text-left w-full py-1 text-amber-700 font-bold flex items-center gap-1.5 border-t border-dashed border-gray-100 mt-1 pt-1"
                >
                  <Shield className="h-3.5 w-3.5 text-amber-500" /> Admin Dashboard
                </button>
              )}
              <button 
                onClick={onSignOut}
                className="hover:text-red-600 text-left w-full py-1.5 text-red-700 border-t border-gray-100 mt-2 flex items-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Returns & Orders */}
        <div 
          onClick={() => onNavigate('orders')}
          className="hidden sm:flex flex-col text-xs leading-none cursor-pointer hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded"
        >
          <span className="text-gray-400">Returns</span>
          <span className="font-bold text-sm text-gray-100 mt-0.5">& Orders</span>
        </div>

        {/* Wishlist Shortcut */}
        <div 
          onClick={() => onNavigate('wishlist')}
          className="flex items-center cursor-pointer hover:outline hover:outline-1 hover:outline-white px-2 py-1.5 rounded relative text-white"
        >
          <Heart className="h-6 w-6 text-[#FEB069]" />
          {wishlistCount > 0 && (
            <span className="absolute -top-1 -right-0.5 bg-[#FF9900] text-[#131921] font-bold rounded-full text-[10px] h-4.5 w-4.5 flex items-center justify-center border-2 border-[#131921]">
              {wishlistCount}
            </span>
          )}
        </div>

        {/* Shopping Cart Indicator */}
        <div 
          onClick={() => onNavigate('cart')}
          className="flex items-center cursor-pointer hover:outline hover:outline-1 hover:outline-white px-2 py-1.5 rounded relative"
        >
          <ShoppingCart className="h-6 w-6 text-white" />
          <span className="absolute -top-1 right-1.5 bg-[#FF9900] text-[#131921] font-extrabold rounded-full text-[10px] h-4.5 w-4.5 flex items-center justify-center border-2 border-[#131921]">
            {cartCount}
          </span>
          <span className="hidden lg:inline text-xs font-bold text-gray-100 self-end ml-1">Cart</span>
        </div>

      </div>

      {/* Subnav links */}
      <div className="bg-[#232F3E] text-white px-4 py-1.5 flex items-center text-xs justify-between">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar whitespace-nowrap">
          <button 
            onClick={() => {
              onSearch('', 'All');
              setSelectedCat('All');
              onNavigate('home');
            }}
            className="font-bold hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded"
          >
            All Products
          </button>
          
          {categories.slice(1).map(cat => (
            <button
              key={cat}
              onClick={() => {
                onSearch('', cat);
                setSelectedCat(cat);
                onNavigate('home');
              }}
              className={`hover:outline hover:outline-1 hover:outline-white px-2 py-1 rounded ${
                activeView === 'home' && selectedCat === cat ? 'text-[#FEB069] font-bold' : ''
              }`}
            >
              {cat}
            </button>
          ))}
          
          <span className="h-4 w-px bg-gray-600"></span>
          
          <span className="text-gray-300 font-medium">Deals of the Day</span>
          <span className="flex items-center gap-1 font-bold text-[#FEB069]">
            <Sparkles className="h-3 w-3" /> Prime Eligible
          </span>
        </div>
        
        {currentUser?.role === 'admin' && (
          <div 
            onClick={() => onNavigate('admin')}
            className="flex items-center gap-1 font-bold text-amber-400 hover:underline cursor-pointer"
          >
            <Shield className="h-3.5 w-3.5" /> Admin Panel
          </div>
        )}
      </div>
    </header>
  );
}
