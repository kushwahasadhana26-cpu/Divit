import React, { useState, useEffect } from 'react';
import { Package, MapPin, Calendar, Clock, CreditCard, ChevronRight, CheckCircle, Truck, ShoppingBag, ShieldAlert } from 'lucide-react';
import { Order } from '../types';
import { ordersService } from '../services/firebase';

interface OrdersViewProps {
  currentUser: any;
  onNavigate: (view: 'home' | 'detail' | 'cart' | 'wishlist' | 'orders' | 'admin', productId?: string) => void;
}

export default function OrdersView({ currentUser, onNavigate }: OrdersViewProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        const list = await ordersService.getOrders(currentUser.uid);
        setOrders(list);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E77600]"></div>
      </div>
    );
  }

  // Visual status map helper
  const getStatusDetails = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return { step: 1, text: 'Order Placed', color: 'text-blue-500 bg-blue-50', border: 'border-blue-200' };
      case 'processing':
        return { step: 2, text: 'Processing & Packed', color: 'text-amber-600 bg-amber-50', border: 'border-amber-200' };
      case 'shipped':
        return { step: 3, text: 'Shipped & Out for Delivery', color: 'text-indigo-600 bg-indigo-50', border: 'border-indigo-200' };
      case 'delivered':
        return { step: 4, text: 'Delivered', color: 'text-green-600 bg-green-50', border: 'border-green-200' };
      case 'cancelled':
        return { step: 0, text: 'Cancelled', color: 'text-red-600 bg-red-50', border: 'border-red-200' };
    }
  };

  return (
    <div className="bg-[#EAEDED] min-h-screen pb-16 pt-6">
      <div className="max-w-4xl mx-auto px-4">
        
        <div className="bg-white p-6 rounded shadow-xs border border-gray-200">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 border-b border-gray-100 pb-3 mb-6 flex items-center gap-2">
            <Package className="h-6 w-6 text-amber-500" /> Your Orders & Shipments
          </h1>

          {orders.length > 0 ? (
            <div className="space-y-8">
              {orders.map((order) => {
                const statusDetails = getStatusDetails(order.status);
                const isCancelled = order.status === 'cancelled';
                
                return (
                  <div 
                    key={order.id}
                    className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-xs"
                  >
                    {/* Order header row */}
                    <div className="bg-gray-50 p-4 border-b border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-gray-500">
                      <div>
                        <p className="uppercase text-[10px] tracking-wider text-gray-400">Order Placed</p>
                        <p className="text-gray-800 font-bold mt-1">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <p className="uppercase text-[10px] tracking-wider text-gray-400">Total Paid</p>
                        <p className="text-gray-800 font-bold mt-1">₹{order.totalAmount.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="uppercase text-[10px] tracking-wider text-gray-400">Ship To</p>
                        <div className="relative group mt-1">
                          <span className="text-blue-600 hover:underline hover:text-orange-700 cursor-pointer flex items-center gap-0.5">
                            {order.shippingAddress.fullName}
                          </span>
                          {/* hover address display */}
                          <div className="absolute left-0 top-full mt-1 hidden group-hover:block bg-white text-gray-700 font-medium rounded p-3 shadow-md border border-gray-200 w-48 z-10 text-[11px] leading-relaxed">
                            <p className="font-bold text-gray-900">{order.shippingAddress.fullName}</p>
                            <p>{order.shippingAddress.street}</p>
                            <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zipCode}</p>
                            <p className="font-bold mt-1">{order.shippingAddress.phone}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <p className="uppercase text-[10px] tracking-wider text-gray-400">Order ID</p>
                        <p className="text-gray-700 font-semibold mt-1">#{order.orderNumber}</p>
                      </div>
                    </div>

                    <div className="p-5 space-y-6">
                      
                      {/* Delivery estimation header */}
                      <div className="flex justify-between items-start gap-4 flex-wrap">
                        <div>
                          {isCancelled ? (
                            <h3 className="text-base font-bold text-red-600 flex items-center gap-1.5">
                              <ShieldAlert className="h-5 w-5" /> This Order Was Cancelled
                            </h3>
                          ) : order.status === 'delivered' ? (
                            <h3 className="text-base font-bold text-green-700 flex items-center gap-1.5">
                              <CheckCircle className="h-5 w-5" /> Delivered on {order.eta}
                            </h3>
                          ) : (
                            <h3 className="text-base font-bold text-gray-800 flex items-center gap-1.5">
                              <Clock className="h-5 w-5 text-amber-500 animate-pulse" /> Estimated Delivery: <span className="text-[#FF9900]">{order.eta}</span>
                            </h3>
                          )}
                          <p className="text-[10px] text-gray-400 mt-0.5">Payment Verified Ref: {order.paymentId || 'Simulated COD'}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded text-xs font-bold border uppercase ${statusDetails.color} ${statusDetails.border}`}>
                          {statusDetails.text}
                        </span>
                      </div>

                      {/* VISUAL MULTI-STAGE STEP PROGRESS BAR */}
                      {!isCancelled && (
                        <div className="pt-2">
                          <div className="relative flex justify-between items-center max-w-xl mx-auto">
                            
                            {/* Connecting Gray Line */}
                            <div className="absolute left-0 right-0 h-1 bg-gray-200 -z-0"></div>
                            
                            {/* Connecting Colored Progress Line */}
                            <div 
                              className="absolute left-0 h-1 bg-green-500 transition-all duration-700 -z-0"
                              style={{ 
                                width: `${
                                  order.status === 'pending' ? '0%' :
                                  order.status === 'processing' ? '33.33%' :
                                  order.status === 'shipped' ? '66.66%' : '100%'
                                }` 
                              }}
                            ></div>

                            {/* Stage Node 1: Placed */}
                            <div className="flex flex-col items-center relative z-10">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold text-xs ${
                                statusDetails.step >= 1 
                                  ? 'bg-green-500 border-green-500 text-white shadow-xs' 
                                  : 'bg-white border-gray-300 text-gray-400'
                              }`}>
                                <CheckCircle className="h-4 w-4" />
                              </div>
                              <span className="text-[10px] font-bold text-gray-600 mt-2">Ordered</span>
                            </div>

                            {/* Stage Node 2: Processing */}
                            <div className="flex flex-col items-center relative z-10">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold text-xs ${
                                statusDetails.step >= 2 
                                  ? 'bg-green-500 border-green-500 text-white shadow-xs' 
                                  : 'bg-white border-gray-300 text-gray-400'
                              }`}>
                                <Package className="h-4 w-4" />
                              </div>
                              <span className="text-[10px] font-bold text-gray-600 mt-2">Packed</span>
                            </div>

                            {/* Stage Node 3: Shipped */}
                            <div className="flex flex-col items-center relative z-10">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold text-xs ${
                                statusDetails.step >= 3 
                                  ? 'bg-green-500 border-green-500 text-white shadow-xs' 
                                  : 'bg-white border-gray-300 text-gray-400'
                              }`}>
                                <Truck className="h-4 w-4" />
                              </div>
                              <span className="text-[10px] font-bold text-gray-600 mt-2">Shipped</span>
                            </div>

                            {/* Stage Node 4: Delivered */}
                            <div className="flex flex-col items-center relative z-10">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-bold text-xs ${
                                statusDetails.step >= 4 
                                  ? 'bg-green-500 border-green-500 text-white shadow-xs' 
                                  : 'bg-white border-gray-300 text-gray-400'
                              }`}>
                                <CheckCircle className="h-4 w-4" />
                              </div>
                              <span className="text-[10px] font-bold text-gray-600 mt-2">Delivered</span>
                            </div>

                          </div>
                        </div>
                      )}

                      {/* Ordered Items row list */}
                      <div className="border-t border-gray-100 pt-4 space-y-4">
                        {order.items.map((item) => (
                          <div 
                            key={item.product.id}
                            className="flex items-center gap-4 text-xs font-medium"
                          >
                            <div 
                              onClick={() => onNavigate('detail', item.product.id)}
                              className="h-14 w-14 p-1 bg-gray-50 border rounded flex items-center justify-center cursor-pointer shrink-0"
                            >
                              <img src={item.product.image} alt={item.product.title} className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 
                                onClick={() => onNavigate('detail', item.product.id)}
                                className="font-bold text-gray-800 hover:text-orange-700 cursor-pointer line-clamp-1"
                              >
                                {item.product.title}
                              </h4>
                              <p className="text-[10px] text-gray-500 mt-1 uppercase font-bold">
                                Qty: {item.quantity} 
                                {item.selectedColor && ` • Color: ${item.selectedColor}`}
                                {item.selectedSize && ` • Size: ${item.selectedSize}`}
                              </p>
                            </div>
                            <span className="font-extrabold text-gray-900 shrink-0">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-800">You haven't placed any orders yet</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                Browse our e-commerce catalog, add amazing items to your shopping cart, and experience seamless Razorpay checkout.
              </p>
              <button
                onClick={() => onNavigate('home')}
                className="mt-6 rounded bg-[#FFD814] hover:bg-[#F7CA00] border border-[#F0C14B] px-6 py-2 text-xs font-semibold text-gray-900 shadow-xs"
              >
                Go to Catalog
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
