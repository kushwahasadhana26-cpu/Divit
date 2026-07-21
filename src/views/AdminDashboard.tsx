import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  ShieldCheck, Package, DollarSign, ShoppingCart, Plus, Edit, Trash2, 
  ChevronDown, ArrowUpRight, TrendingUp, HelpCircle, Eye, RefreshCw, Star, X
} from 'lucide-react';
import { Product, Order, Category } from '../types';
import { productsService, ordersService } from '../services/firebase';

interface AdminDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
  onNavigate: (view: any, productId?: string) => void;
}

export default function AdminDashboard({
  products,
  onRefreshProducts,
  onNavigate
}: AdminDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Tab control
  const [activeTab, setActiveTab] = useState<'stats' | 'inventory' | 'orders'>('stats');
  
  // Product Form modal / collapse
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Product Form fields
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(19.99);
  const [originalPrice, setOriginalPrice] = useState<number | undefined>(undefined);
  const [stock, setStock] = useState(20);
  const [image, setImage] = useState('');
  const [primeEligible, setPrimeEligible] = useState(true);
  const [colorsInput, setColorsInput] = useState('');
  const [sizesInput, setSizesInput] = useState('');
  
  // Dynamic specs builder
  const [specs, setSpecs] = useState<{ name: string; value: string }[]>([
    { name: 'Warranty', value: '1 Year Manufacturer Warranty' }
  ]);
  const [newSpecName, setNewSpecName] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');

  useEffect(() => {
    fetchAdminOrders();
  }, []);

  const fetchAdminOrders = async () => {
    setLoading(true);
    try {
      const allOrders = await ordersService.getAllOrders();
      setOrders(allOrders);
    } catch (err) {
      console.error("Error fetching admin orders:", err);
    } finally {
      setLoading(false);
    }
  };

  // Stats Calculations
  const totalRevenue = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((acc, o) => acc + o.totalAmount, 0);

  const totalOrdersCount = orders.length;
  
  const totalInventoryStock = products.reduce((acc, p) => acc + p.stock, 0);

  // Recharts BarChart Data (Sales by category)
  const categorySalesMap: Record<string, number> = {};
  orders
    .filter(o => o.status !== 'cancelled')
    .forEach(o => {
      o.items.forEach(item => {
        const cat = item.product.category;
        const total = item.product.price * item.quantity;
        categorySalesMap[cat] = (categorySalesMap[cat] || 0) + total;
      });
    });

  const barChartData = Object.keys(categorySalesMap).map(cat => ({
    name: cat,
    Sales: Math.round(categorySalesMap[cat])
  }));

  // Recharts PieChart Data (Stock breakdown by category)
  const categoryStockMap: Record<string, number> = {};
  products.forEach(p => {
    categoryStockMap[p.category] = (categoryStockMap[p.category] || 0) + p.stock;
  });

  const pieChartColors = ['#1C2541', '#E77600', '#128C7E', '#3F51B5', '#9C27B0'];
  const pieChartData = Object.keys(categoryStockMap).map(cat => ({
    name: cat,
    value: categoryStockMap[cat]
  }));

  // Order status transiting handler
  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      await ordersService.updateOrderStatus(orderId, status);
      // Update local state orders list
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch (err) {
      console.error("Status update failed:", err);
    }
  };

  // Delete product handler
  const handleDeleteProduct = async (id: string) => {
    if (confirm("Are you sure you want to delete this product? This action is irreversible.")) {
      try {
        await productsService.deleteProduct(id);
        onRefreshProducts();
      } catch (err) {
        console.error("Product deletion failed:", err);
      }
    }
  };

  // Spec helper list adders
  const handleAddSpec = () => {
    if (newSpecName.trim() && newSpecValue.trim()) {
      setSpecs(prev => [...prev, { name: newSpecName, value: newSpecValue }]);
      setNewSpecName('');
      setNewSpecValue('');
    }
  };

  const handleRemoveSpec = (idx: number) => {
    setSpecs(prev => prev.filter((_, i) => i !== idx));
  };

  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setTitle('');
    setBrand('');
    setCategory('Electronics');
    setDescription('');
    setPrice(19.99);
    setOriginalPrice(undefined);
    setStock(20);
    setImage('');
    setPrimeEligible(true);
    setColorsInput('');
    setSizesInput('');
    setSpecs([{ name: 'Warranty', value: '1 Year Manufacturer Warranty' }]);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (prod: Product) => {
    setEditingProduct(prod);
    setTitle(prod.title);
    setBrand(prod.brand);
    setCategory(prod.category);
    setDescription(prod.description);
    setPrice(prod.price);
    setOriginalPrice(prod.originalPrice);
    setStock(prod.stock);
    setImage(prod.image);
    setPrimeEligible(!!prod.primeEligible);
    setColorsInput(prod.colors ? prod.colors.join(', ') : '');
    setSizesInput(prod.sizes ? prod.sizes.join(', ') : '');
    setSpecs(prod.specs || []);
    setIsFormOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !brand.trim() || !description.trim() || !image.trim()) {
      alert("Please fill all required text fields.");
      return;
    }

    const payload = {
      title,
      brand,
      category,
      description,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      stock: Number(stock),
      image,
      primeEligible,
      specs,
      colors: colorsInput.trim() ? colorsInput.split(',').map(s => s.trim()).filter(Boolean) : undefined,
      sizes: sizesInput.trim() ? sizesInput.split(',').map(s => s.trim()).filter(Boolean) : undefined,
      rating: editingProduct ? editingProduct.rating : 5,
      reviewsCount: editingProduct ? editingProduct.reviewsCount : 1
    };

    try {
      if (editingProduct) {
        await productsService.updateProduct(editingProduct.id, payload);
      } else {
        await productsService.addProduct(payload);
      }
      setIsFormOpen(false);
      onRefreshProducts();
    } catch (err) {
      console.error("Failed saving product:", err);
    }
  };

  return (
    <div className="bg-[#EAEDED] min-h-screen pb-16 pt-6">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Admin Title Board */}
        <div className="bg-white p-6 rounded-lg shadow-xs border border-gray-200 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 p-2.5 rounded-full text-[#E77600]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Amazon Administrative Console</h1>
              <p className="text-xs text-gray-500 mt-0.5">Manage products, monitor global orders, and audit revenue performance stats.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleOpenAddForm}
              className="rounded bg-gray-900 hover:bg-gray-800 text-white font-bold px-4 py-2 text-xs flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add New Product
            </button>
            <button
              onClick={fetchAdminOrders}
              className="rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-bold px-3 py-2 text-xs flex items-center gap-1"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
        </div>

        {/* Analytics Hero Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-lg shadow-xs border border-gray-200 flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-full text-green-600 shrink-0">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Sales</p>
              <p className="text-xl font-black text-gray-900 mt-1">₹{totalRevenue.toFixed(2)}</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-lg shadow-xs border border-gray-200 flex items-center gap-4">
            <div className="bg-indigo-100 p-3 rounded-full text-indigo-600 shrink-0">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Placed Orders</p>
              <p className="text-xl font-black text-gray-900 mt-1">{totalOrdersCount} Orders</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-lg shadow-xs border border-gray-200 flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-full text-amber-600 shrink-0">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Items Stock</p>
              <p className="text-xl font-black text-gray-900 mt-1">{totalInventoryStock} Pieces</p>
            </div>
          </div>
        </div>

        {/* Console Tab Controller */}
        <div className="flex border-b border-gray-200 gap-4 mb-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('stats')}
            className={`pb-3 border-b-2 px-1 transition-all ${
              activeTab === 'stats'
                ? 'border-[#E77600] text-[#E77600] font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Performance Charts
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 border-b-2 px-1 transition-all ${
              activeTab === 'inventory'
                ? 'border-[#E77600] text-[#E77600] font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Inventory Management ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 border-b-2 px-1 transition-all ${
              activeTab === 'orders'
                ? 'border-[#E77600] text-[#E77600] font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Order Dispatching Statuses ({orders.length})
          </button>
        </div>

        {/* TAB 1: CHARTS AND GRAPHS */}
        {activeTab === 'stats' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Sales Chart */}
            <div className="bg-white p-5 rounded-lg border border-gray-200">
              <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-1">
                <TrendingUp className="h-4 w-4 text-green-500" /> Sales Revenue by Category (INR)
              </h3>
              {barChartData.length > 0 ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                      <Legend />
                      <Bar dataKey="Sales" fill="#E77600" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-20">No sales transactions compiled yet. Place an order to see results.</p>
              )}
            </div>

            {/* Inventory Pie Chart */}
            <div className="bg-white p-5 rounded-lg border border-gray-200 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-1">
                  <Package className="h-4 w-4 text-indigo-500" /> Stock Level Breakdown by Category (Pieces)
                </h3>
                {pieChartData.length > 0 ? (
                  <div className="h-56 w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={pieChartColors[index % pieChartColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} Pcs`, 'Stock']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 text-center py-20">No inventory products loaded.</p>
                )}
              </div>
              
              {/* Legend custom list */}
              <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center text-[10px] text-gray-600 font-semibold pt-4 border-t border-gray-50">
                {pieChartData.map((data, i) => (
                  <div key={data.name} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: pieChartColors[i % pieChartColors.length] }}></span>
                    <span>{data.name} ({data.value})</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: INVENTORY LIST TABLE */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider">
                    <th className="px-6 py-3.5">Product</th>
                    <th className="px-6 py-3.5">Category</th>
                    <th className="px-6 py-3.5">Price (INR)</th>
                    <th className="px-6 py-3.5">Stock</th>
                    <th className="px-6 py-3.5">Rating</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3 font-medium">
                        <img src={p.image} alt={p.title} className="h-10 w-10 object-contain p-0.5 border rounded" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 truncate max-w-xs">{p.title}</p>
                          <p className="text-[10px] text-gray-400">Brand: {p.brand} | ID: {p.id}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-100 font-semibold text-[10px]">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">₹{p.price.toFixed(2)}</td>
                      <td className="px-6 py-4 font-bold">
                        <span className={p.stock <= 10 ? 'text-red-600' : 'text-gray-700'}>
                          {p.stock} units
                        </span>
                      </td>
                      <td className="px-6 py-4 flex items-center gap-0.5 text-orange-500 mt-3 border-0">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span className="font-bold text-gray-700 text-[11px]">{p.rating}</span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1.5">
                        <button
                          onClick={() => handleOpenEditForm(p)}
                          className="rounded p-1 text-blue-600 hover:bg-blue-50 transition-colors inline-flex items-center justify-center cursor-pointer"
                          title="Edit product"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="rounded p-1 text-red-600 hover:bg-red-50 transition-colors inline-flex items-center justify-center cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDER TRANSITION dispatcher BOARD */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs">
            {orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider">
                      <th className="px-6 py-3.5">Order Info</th>
                      <th className="px-6 py-3.5">Customer details</th>
                      <th className="px-6 py-3.5">Purchased items</th>
                      <th className="px-6 py-3.5">Grand Total</th>
                      <th className="px-6 py-3.5">Current Status</th>
                      <th className="px-6 py-3.5 text-right">Dispatch Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {orders.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900">#{o.orderNumber}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{o.createdAt.split('T')[0]}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-800">{o.shippingAddress.fullName}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{o.shippingAddress.city}, {o.shippingAddress.phone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="max-w-xs space-y-1">
                            {o.items.map((item, idx) => (
                              <p key={idx} className="truncate text-gray-600 font-semibold">
                                • {item.product.title} <strong className="text-gray-900">x{item.quantity}</strong>
                              </p>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-black text-gray-900">₹{o.totalAmount.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                            o.status === 'pending' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                            o.status === 'processing' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            o.status === 'shipped' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            o.status === 'delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                            'bg-red-50 text-red-600 border-red-200'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateStatus(o.id, e.target.value as any)}
                            className="text-[11px] border border-gray-300 rounded px-2.5 py-1 bg-white outline-none font-semibold cursor-pointer focus:border-[#E77600]"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-gray-500 text-center py-16">No customer orders recorded in databases yet.</p>
            )}
          </div>
        )}

      </div>

      {/* COMPREHENSIVE ADD/EDIT PRODUCT OVERLAY MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col">
            
            {/* Header */}
            <div className="bg-[#131921] px-6 py-4 text-white flex justify-between items-center shrink-0">
              <h2 className="text-base font-bold flex items-center gap-1.5">
                <Package className="h-5 w-5 text-amber-500" />
                {editingProduct ? `Edit Details: ${editingProduct.brand}` : 'Add New E-Commerce Product'}
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Product Title / Headline *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Kindle Scribe with Premium Pen"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Brand Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Amazon, Apple, Sony"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-gray-300 rounded px-2.5 py-1.5 outline-none focus:border-amber-500 bg-white text-xs"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Books & Media">Books & Media</option>
                    <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Selling Price (INR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.1"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Original Price / M.R.P. (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 29.99"
                    value={originalPrice || ''}
                    onChange={(e) => setOriginalPrice(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">High-Res Image URL *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Inventory Stock level *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Available Colors (Optional, comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g., Charcoal, Glacier White, Deep Sea Blue"
                    value={colorsInput}
                    onChange={(e) => setColorsInput(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Available Sizes (Optional, comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g., Slim, Standard, Plus"
                    value={sizesInput}
                    onChange={(e) => setSizesInput(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-1.5 outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-1">Product Description / Bullet Points *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Summarize product qualities, warranties, and special features."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2.5 outline-none focus:border-amber-500 text-xs"
                />
              </div>

              {/* TECHNICAL SPECIFICATIONS DYNAMIC BUILDER */}
              <div className="border border-gray-150 rounded p-4 bg-gray-50/50 space-y-3">
                <h4 className="text-xs font-extrabold text-gray-800 border-b border-gray-200 pb-1.5">Add Technical Specs</h4>
                
                {/* list specs added */}
                {specs.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-600 bg-white p-2 rounded border">
                    {specs.map((spec, i) => (
                      <div key={i} className="flex justify-between items-center border border-gray-100 p-1 rounded bg-gray-50/20">
                        <span className="truncate max-w-[120px]"><strong>{spec.name}:</strong> {spec.value}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSpec(i)}
                          className="text-red-500 font-bold hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* input row */}
                <div className="grid grid-cols-3 gap-2 items-end">
                  <div>
                    <label className="block text-[10px] text-gray-500">Spec Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Battery Life"
                      value={newSpecName}
                      onChange={(e) => setNewSpecName(e.target.value)}
                      className="mt-1 w-full border border-gray-300 bg-white rounded px-2.5 py-1 text-[11px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500">Spec Value</label>
                    <input
                      type="text"
                      placeholder="e.g., Up to 20 hours"
                      value={newSpecValue}
                      onChange={(e) => setNewSpecValue(e.target.value)}
                      className="mt-1 w-full border border-gray-300 bg-white rounded px-2.5 py-1 text-[11px] outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSpec}
                    className="rounded bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 py-1.5 font-bold transition-all flex items-center justify-center gap-0.5 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Insert Spec
                  </button>
                </div>
              </div>

              {/* Checks */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="primeEligibilityCheck"
                  checked={primeEligible}
                  onChange={(e) => setPrimeEligible(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500 border-gray-300 h-4 w-4 cursor-pointer"
                />
                <label htmlFor="primeEligibilityCheck" className="text-xs text-gray-800 cursor-pointer select-none">
                  Product is eligible for Amazon Prime (Free 2-day delivery inside India)
                </label>
              </div>

              {/* Actions Footer */}
              <div className="flex gap-2 justify-end border-t border-gray-100 pt-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-[#FF9900] hover:bg-[#E58A00] text-[#131921] font-bold px-5 py-2 transition-colors cursor-pointer"
                >
                  {editingProduct ? 'Save Product Details' : 'Publish Product to Catalog'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
