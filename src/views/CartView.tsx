import React, { useState } from 'react';
import { ShoppingCart, Trash2, Heart, ShieldCheck, MapPin, Sparkles, CheckCircle, ChevronRight, Edit2, Plus, Minus } from 'lucide-react';
import { CartItem, Product, Address, Order } from '../types';
import RazorpayModal from '../components/RazorpayModal';
import { authService, ordersService } from '../services/firebase';

interface CartViewProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onMoveToWishlist: (product: Product) => void;
  onClearCart: () => void;
  onNavigate: (view: 'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin', productId?: string) => void;
  currentUser: any;
  onUpdateUserAddress: (address: Address) => void;
}

export default function CartView({
  cartItems,
  onUpdateQuantity,
  onRemoveFromCart,
  onMoveToWishlist,
  onClearCart,
  onNavigate,
  currentUser,
  onUpdateUserAddress
}: CartViewProps) {
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [addressEditing, setAddressEditing] = useState(!currentUser?.address);
  
  // Address form fields
  const [fullName, setFullName] = useState(currentUser?.address?.fullName || '');
  const [street, setStreet] = useState(currentUser?.address?.street || '');
  const [city, setCity] = useState(currentUser?.address?.city || '');
  const [state, setState] = useState(currentUser?.address?.state || '');
  const [zipCode, setZipCode] = useState(currentUser?.address?.zipCode || '');
  const [phone, setPhone] = useState(currentUser?.address?.phone || '');
  const [country] = useState('India');
  const [addressError, setAddressError] = useState<string | null>(null);

  // Subtotal calculations
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const isFreeShipping = itemsSubtotal >= 100 || itemsSubtotal === 0;
  const shippingCharge = isFreeShipping ? 0 : 40;
  const taxCharge = itemsSubtotal * 0.18; // 18% GST typical in India e-commerce
  const grandTotal = itemsSubtotal + shippingCharge + taxCharge;

  // Free shipping progress milestones
  const progressToFreeShipping = Math.min(100, (itemsSubtotal / 100) * 100);
  const amountNeededForFreeShipping = 100 - itemsSubtotal;

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressError(null);

    if (!fullName.trim() || !street.trim() || !city.trim() || !state.trim() || !zipCode.trim() || !phone.trim()) {
      setAddressError("Please fill out all address details.");
      return;
    }

    const newAddress: Address = {
      fullName,
      street,
      city,
      state,
      zipCode,
      country,
      phone
    };

    try {
      await authService.updateAddress(currentUser.uid, newAddress);
      onUpdateUserAddress(newAddress);
      setAddressEditing(false);
    } catch (err: any) {
      setAddressError(err.message || "Failed to save address details.");
    }
  };

  const handleCheckoutClick = () => {
    if (!currentUser?.address) {
      setAddressError("Please save your shipping address before placing order.");
      setAddressEditing(true);
      // scroll to address form
      document.getElementById("addressSection")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setIsRazorpayOpen(true);
  };

  const handlePaymentSuccess = async (paymentId: string) => {
    try {
      // Create Order
      const deliveryDays = 3;
      const etaDate = new Date();
      etaDate.setDate(etaDate.getDate() + deliveryDays);
      
      await ordersService.createOrder(currentUser.uid, {
        items: cartItems,
        totalAmount: grandTotal,
        tax: taxCharge,
        shipping: shippingCharge,
        status: 'processing', // Payment is done, transition to processing immediately!
        paymentMethod: 'razorpay',
        paymentId,
        shippingAddress: currentUser.address,
        eta: etaDate.toISOString().split('T')[0]
      });

      // Clear Shopping Cart
      onClearCart();
      
      // Navigate to tracking
      onNavigate('orders');
    } catch (err) {
      console.error("Order creation failed", err);
    }
  };

  const handlePaymentFailure = (reason: string) => {
    alert("Razorpay Payment Verification Failed: " + reason);
  };

  return (
    <div className="bg-[#EAEDED] min-h-screen pb-16">
      
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: SHOPPING CART LIST (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Main Items Block */}
          <div className="bg-white p-6 rounded shadow-xs border border-gray-200">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4">
              Shopping Cart
            </h1>

            {cartItems.length > 0 ? (
              <div className="space-y-6 divide-y divide-gray-100">
                {cartItems.map((item) => {
                  const discount = item.product.originalPrice 
                    ? Math.round(((item.product.originalPrice - item.product.price) / item.product.originalPrice) * 100) 
                    : 0;
                  
                  return (
                    <div key={item.product.id} className="pt-6 first:pt-0 flex flex-col sm:flex-row gap-4">
                      
                      {/* Image Thumbnail */}
                      <div 
                        onClick={() => onNavigate('detail', item.product.id)}
                        className="h-28 w-28 shrink-0 border border-gray-200 rounded p-2 bg-gray-50 flex items-center justify-center cursor-pointer"
                      >
                        <img src={item.product.image} alt={item.product.title} className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" />
                      </div>

                      {/* Item Info and Controls */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-4">
                            <h3 
                              onClick={() => onNavigate('detail', item.product.id)}
                              className="text-sm font-bold text-gray-800 hover:text-orange-700 cursor-pointer line-clamp-2"
                            >
                              {item.product.title}
                            </h3>
                            <span className="text-base font-extrabold text-[#111] shrink-0">
                              ₹{(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>

                          <p className="text-[10px] text-green-700 font-bold mt-1 uppercase tracking-wider">In Stock</p>

                          {/* Extra configurations selected */}
                          {(item.selectedColor || item.selectedSize) && (
                            <div className="flex gap-2 text-[10px] text-gray-500 font-bold uppercase mt-1">
                              {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                              {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                            </div>
                          )}

                          {item.product.primeEligible && (
                            <div className="flex items-center gap-1 mt-1.5">
                              <span className="bg-[#FF9900] text-[#131921] text-[8px] font-black px-1 rounded uppercase">Prime</span>
                              <span className="text-[10px] text-gray-500 font-bold">FREE Delivery available</span>
                            </div>
                          )}
                        </div>

                        {/* Quantity and Actions list */}
                        <div className="flex items-center gap-4 flex-wrap pt-3 mt-3 border-t border-dashed border-gray-100">
                          
                          {/* Quantity control pill */}
                          <div className="flex items-center border border-gray-300 rounded bg-gray-50">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                              className="p-1 hover:bg-gray-200 text-gray-600 rounded-l"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-bold text-gray-800">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, Math.min(item.product.stock, item.quantity + 1))}
                              className="p-1 hover:bg-gray-200 text-gray-600 rounded-r"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveFromCart(item.product.id)}
                            className="text-xs text-red-600 hover:underline font-semibold flex items-center gap-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>

                          <button
                            onClick={() => onMoveToWishlist(item.product)}
                            className="text-xs text-blue-600 hover:underline font-semibold flex items-center gap-1"
                          >
                            <Heart className="h-3.5 w-3.5" /> Save for later
                          </button>

                        </div>

                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-800">Your Shopping Cart is empty.</h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                  Browse products, discover active deals, and find exactly what you need.
                </p>
                <button
                  onClick={() => onNavigate('home')}
                  className="mt-6 rounded bg-[#FFD814] hover:bg-[#F7CA00] border border-[#F0C14B] px-6 py-2 text-xs font-semibold text-gray-900 shadow-xs"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* SHIPPING ADDRESS SECTION */}
          {currentUser && (
            <div id="addressSection" className="bg-white p-6 rounded shadow-xs border border-gray-200 space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-red-500" /> Shipping & Delivery Address
                </h2>
                {!addressEditing && (
                  <button
                    onClick={() => setAddressEditing(true)}
                    className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit Details
                  </button>
                )}
              </div>

              {addressError && (
                <div className="rounded-md bg-red-50 p-3 border border-red-200 text-xs text-red-700">
                  {addressError}
                </div>
              )}

              {addressEditing ? (
                <form onSubmit={handleSaveAddress} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Sadhana Kushwaha"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700">Contact Number</label>
                      <input
                        type="text"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700">Flat, House no., Building, Apartment</label>
                    <input
                      type="text"
                      required
                      placeholder="102 Tech Enclave, Sector V"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700">Town/City</label>
                      <input
                        type="text"
                        required
                        placeholder="Mumbai"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700">State</label>
                      <input
                        type="text"
                        required
                        placeholder="Maharashtra"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700">Pincode / ZIP</label>
                      <input
                        type="text"
                        required
                        placeholder="400001"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="mt-1 w-full rounded border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded bg-gray-900 text-white font-semibold px-4 py-1.5 text-xs hover:bg-gray-800 transition-colors cursor-pointer"
                    >
                      Save Shipping Address
                    </button>
                    {currentUser?.address && (
                      <button
                        type="button"
                        onClick={() => setAddressEditing(false)}
                        className="rounded border border-gray-300 text-gray-700 px-4 py-1.5 text-xs hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="bg-gray-50 rounded border border-gray-200 p-4 text-xs space-y-1">
                  <p className="font-bold text-gray-800 text-sm">{currentUser.address.fullName}</p>
                  <p className="text-gray-600">{currentUser.address.street}</p>
                  <p className="text-gray-600">{currentUser.address.city}, {currentUser.address.state} - {currentUser.address.zipCode}</p>
                  <p className="text-gray-600">{currentUser.address.country}</p>
                  <p className="text-gray-500 font-semibold pt-1">Phone: {currentUser.address.phone}</p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: CART CHECKOUT SIDEBAR (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Free Shipping Milestone bar */}
          {itemsSubtotal > 0 && (
            <div className="bg-white p-5 rounded shadow-xs border border-gray-200 space-y-2">
              <div className="flex gap-2 items-start text-xs text-gray-700">
                <CheckCircle className={`h-5 w-5 shrink-0 ${isFreeShipping ? 'text-green-600' : 'text-gray-300'}`} />
                <div>
                  {isFreeShipping ? (
                    <p className="font-bold text-green-700">Your order qualifies for FREE Shipping!</p>
                  ) : (
                    <p className="font-medium text-gray-600">
                      Add <strong className="text-orange-600">₹{amountNeededForFreeShipping.toFixed(2)}</strong> more of items to qualify for FREE shipping.
                    </p>
                  )}
                  <p className="text-[10px] text-gray-400 mt-0.5">Applies to Standard Delivery inside India.</p>
                </div>
              </div>

              {/* Progress visual bar */}
              <div className="w-full h-2 bg-gray-100 rounded-full border border-gray-200 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${isFreeShipping ? 'bg-green-600' : 'bg-orange-400'}`}
                  style={{ width: `${progressToFreeShipping}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Cart checkout details */}
          {cartItems.length > 0 && (
            <div className="bg-white p-5 rounded shadow-xs border border-gray-200 space-y-4">
              <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2 mb-2 uppercase tracking-wider">Order Summary</h2>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-gray-600 font-medium">
                  <span>Price ({cartItems.reduce((a,i) => a + i.quantity, 0)} items)</span>
                  <span>₹{itemsSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600 font-medium">
                  <span>Delivery Charges</span>
                  <span className={isFreeShipping ? 'text-green-700 font-bold' : ''}>
                    {isFreeShipping ? 'FREE' : `₹${shippingCharge}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600 font-medium">
                  <span>GST/Tax (18%)</span>
                  <span>₹{taxCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-gray-900 border-t border-dashed border-gray-200 pt-3">
                  <span>Total Amount</span>
                  <span className="text-orange-700">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckoutClick}
                className="w-full rounded bg-[#FFD814] hover:bg-[#F7CA00] border border-[#F0C14B] text-gray-900 font-bold py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
              >
                Proceed to Pay ₹{grandTotal.toFixed(2)}
              </button>

              <div className="text-[10px] text-gray-500 flex items-center gap-1 justify-center pt-2">
                <ShieldCheck className="h-4 w-4 text-[#128C7E]" /> Secure Gateway 100% Guaranteed Payments
              </div>
            </div>
          )}

        </div>

      </div>

      {/* RAZORPAY PAYMENT SIMULATION MODAL */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        amount={grandTotal}
        orderId={'ord_' + Math.random().toString(36).substr(2, 9)}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        userEmail={currentUser?.email || 'user@gmail.com'}
        userPhone={currentUser?.address?.phone || '+91 98765 43210'}
      />

    </div>
  );
}
