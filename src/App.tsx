import React, { useState, useEffect } from 'react';
import { authService, productsService } from './services/firebase';
import { User, Product, CartItem, Address } from './types';
import Navbar from './components/Navbar';
import AuthView from './views/AuthView';
import MainStore from './views/MainStore';
import ProductDetail from './views/ProductDetail';
import CartView from './views/CartView';
import WishlistView from './views/WishlistView';
import OrdersView from './views/OrdersView';
import AdminDashboard from './views/AdminDashboard';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Data lists
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);

  // 1. Listen to Auth State Changes
  useEffect(() => {
    const unsub = authService.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 2. Fetch Catalog Products
  const fetchCatalog = async () => {
    try {
      const list = await productsService.getProducts();
      setProducts(list);
    } catch (err) {
      console.error("Failed fetching catalog", err);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  // 3. Load Cart and Wishlist from specific user Storage when user logs in
  useEffect(() => {
    if (currentUser) {
      const storedCart = localStorage.getItem(`amazon_cart_${currentUser.uid}`);
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      } else {
        setCart([]);
      }

      const storedWishlist = localStorage.getItem(`amazon_wishlist_${currentUser.uid}`);
      if (storedWishlist) {
        setWishlist(JSON.parse(storedWishlist));
      } else {
        setWishlist([]);
      }
    } else {
      setCart([]);
      setWishlist([]);
    }
  }, [currentUser]);

  // Synchronize cart changes to local storage
  const syncCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    if (currentUser) {
      localStorage.setItem(`amazon_cart_${currentUser.uid}`, JSON.stringify(updatedCart));
    }
  };

  // Synchronize wishlist changes to local storage
  const syncWishlist = (updatedWishlist: Product[]) => {
    setWishlist(updatedWishlist);
    if (currentUser) {
      localStorage.setItem(`amazon_wishlist_${currentUser.uid}`, JSON.stringify(updatedWishlist));
    }
  };

  // ==========================================
  // E-COMMERCE CORE USER INTERACTIONS
  // ==========================================

  const handleAddToCart = (product: Product, quantity: number = 1, color?: string, size?: string) => {
    if (!currentUser) {
      alert("Please login first to add products to your cart.");
      return;
    }
    
    const existIdx = cart.findIndex(item => item.product.id === product.id);
    const updated = [...cart];
    
    if (existIdx !== -1) {
      updated[existIdx].quantity += quantity;
    } else {
      updated.push({
        product,
        quantity,
        selectedColor: color,
        selectedSize: size
      });
    }
    syncCart(updated);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    const updated = cart.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    );
    syncCart(updated);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updated = cart.filter(item => item.product.id !== productId);
    syncCart(updated);
  };

  const handleToggleWishlist = (product: Product) => {
    if (!currentUser) {
      alert("Please login first to manage your wishlist.");
      return;
    }

    const exists = wishlist.some(item => item.id === product.id);
    let updated;
    if (exists) {
      updated = wishlist.filter(item => item.id !== product.id);
    } else {
      updated = [...wishlist, product];
    }
    syncWishlist(updated);
  };

  const handleMoveToWishlist = (product: Product) => {
    handleRemoveFromCart(product.id);
    const exists = wishlist.some(item => item.id === product.id);
    if (!exists) {
      syncWishlist([...wishlist, product]);
    }
  };

  const handleAddToCartAndRemoveFromWishlist = (product: Product) => {
    const updatedWish = wishlist.filter(item => item.id !== product.id);
    syncWishlist(updatedWish);
    handleAddToCart(product, 1);
  };

  const handleClearCart = () => {
    syncCart([]);
  };

  const handleClearWishlist = () => {
    syncWishlist([]);
  };

  const handleUpdateUserAddress = (address: Address) => {
    if (currentUser) {
      setCurrentUser({ ...currentUser, address });
    }
  };

  const handleSearchSubmit = (query: string, category: string) => {
    setSearchQuery(query);
    setSelectedCategory(category);
  };

  const handleSignOut = async () => {
    await authService.logout();
    setCart([]);
    setWishlist([]);
    setSelectedProductId(null);
    setSearchQuery('');
    setSelectedCategory('All');
    setActiveView('home');
  };

  const handleNavigate = (view: typeof activeView, productId?: string) => {
    setActiveView(view);
    if (productId) {
      setSelectedProductId(productId);
    } else {
      setSelectedProductId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#EAEDED]">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 text-amber-500 animate-spin mx-auto" />
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Loading Amazon E-Commerce...</p>
        </div>
      </div>
    );
  }

  // If not logged in, force authentication
  if (!currentUser) {
    return <AuthView onAuthSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#EAEDED] font-sans antialiased text-gray-800">
      
      {/* Top toolbar navbar */}
      <Navbar
        currentUser={currentUser}
        cartCount={cart.reduce((acc, item) => acc + item.quantity, 0)}
        wishlistCount={wishlist.length}
        activeView={activeView}
        onNavigate={handleNavigate}
        onSearch={handleSearchSubmit}
        onSignOut={handleSignOut}
        products={products}
      />

      {/* Main viewport area */}
      <main className="flex-1">
        {activeView === 'home' && (
          <MainStore
            products={products}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlistIds={wishlist.map(w => w.id)}
          />
        )}

        {activeView === 'detail' && selectedProductId && (
          <ProductDetail
            productId={selectedProductId}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlistIds={wishlist.map(w => w.id)}
            currentUser={currentUser}
          />
        )}

        {activeView === 'cart' && (
          <CartView
            cartItems={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onMoveToWishlist={handleMoveToWishlist}
            onClearCart={handleClearCart}
            onNavigate={handleNavigate}
            currentUser={currentUser}
            onUpdateUserAddress={handleUpdateUserAddress}
          />
        )}

        {activeView === 'wishlist' && (
          <WishlistView
            wishlistItems={wishlist}
            onRemoveFromWishlist={handleToggleWishlist}
            onAddToCartAndRemoveFromWishlist={handleAddToCartAndRemoveFromWishlist}
            onClearWishlist={handleClearWishlist}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            currentUser={currentUser}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboard
            products={products}
            onRefreshProducts={fetchCatalog}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {/* Corporate footer */}
      <footer className="bg-[#232F3E] text-white">
        
        {/* Back to top row */}
        <div 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="bg-[#37475A] text-center py-3 text-xs font-semibold hover:bg-[#485769] cursor-pointer transition-colors"
        >
          Back to top
        </div>

        {/* Directory links */}
        <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs text-gray-300">
          <div>
            <h5 className="font-bold text-sm text-white mb-3">Get to Know Us</h5>
            <ul className="space-y-2 font-medium">
              <li className="hover:underline cursor-pointer">About Us</li>
              <li className="hover:underline cursor-pointer">Careers</li>
              <li className="hover:underline cursor-pointer">Press Releases</li>
              <li className="hover:underline cursor-pointer">Amazon Science</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm text-white mb-3">Connect with Us</h5>
            <ul className="space-y-2 font-medium">
              <li className="hover:underline cursor-pointer">Facebook</li>
              <li className="hover:underline cursor-pointer">Twitter</li>
              <li className="hover:underline cursor-pointer">Instagram</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm text-white mb-3">Make Money with Us</h5>
            <ul className="space-y-2 font-medium">
              <li className="hover:underline cursor-pointer">Sell on Amazon</li>
              <li className="hover:underline cursor-pointer">Sell under Amazon Accelerator</li>
              <li className="hover:underline cursor-pointer">Protect and Build Your Brand</li>
              <li className="hover:underline cursor-pointer">Amazon Global Selling</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-sm text-white mb-3">Let Us Help You</h5>
            <ul className="space-y-2 font-medium">
              <li className="hover:underline cursor-pointer">COVID-19 and Amazon</li>
              <li className="hover:underline cursor-pointer">Your Account</li>
              <li className="hover:underline cursor-pointer">Returns Centre</li>
              <li className="hover:underline cursor-pointer">100% Purchase Protection</li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer row */}
        <div className="border-t border-gray-700 bg-[#131921] py-8 text-center text-[11px] text-gray-400 font-medium space-y-2">
          <div className="flex justify-center gap-4 flex-wrap">
            <span className="hover:underline cursor-pointer">Conditions of Use</span>
            <span className="hover:underline cursor-pointer">Privacy Notice</span>
            <span className="hover:underline cursor-pointer">Interest-Based Ads</span>
          </div>
          <p>© 1996-2026, Amazon.com, Inc. or its affiliates. Simulated Sandbox Deployment powered by Google AI Studio.</p>
        </div>

      </footer>

    </div>
  );
}
