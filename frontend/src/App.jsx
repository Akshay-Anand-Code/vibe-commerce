import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, X, CheckCircle, Package } from 'lucide-react';

// API Service
const API_URL = 'http://localhost:5000/api';

const api = {
  getProducts: async () => {
    const res = await fetch(`${API_URL}/products`);
    return res.json();
  },
  getCart: async () => {
    const res = await fetch(`${API_URL}/cart`);
    return res.json();
  },
  addToCart: async (productId, quantity = 1) => {
    const res = await fetch(`${API_URL}/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity })
    });
    return res.json();
  },
  updateCartItem: async (id, quantity) => {
    const res = await fetch(`${API_URL}/cart/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity })
    });
    return res.json();
  },
  removeFromCart: async (id) => {
    const res = await fetch(`${API_URL}/cart/${id}`, { method: 'DELETE' });
    return res.json();
  },
  checkout: async (name, email, cartItems) => {
    const res = await fetch(`${API_URL}/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, cartItems })
    });
    return res.json();
  }
};

// Product Card Component
const ProductCard = ({ product, onAddToCart, loading }) => (
  <div className="product-card">
    <div className="product-icon">{product.image}</div>
    <h3>{product.name}</h3>
    <p className="description">{product.description}</p>
    <div className="product-footer">
      <span className="price">${product.price.toFixed(2)}</span>
      <button 
        onClick={() => onAddToCart(product._id)} 
        disabled={loading}
        className="btn-add"
      >
        <Plus size={16} /> Add
      </button>
    </div>
  </div>
);

// Cart Item Component
const CartItemRow = ({ item, onUpdateQty, onRemove, loading }) => (
  <div className="cart-item">
    <div className="item-info">
      <span className="item-icon">{item.productId.image}</span>
      <div>
        <h4>{item.productId.name}</h4>
        <p className="item-price">${item.productId.price.toFixed(2)}</p>
      </div>
    </div>
    <div className="item-actions">
      <div className="qty-controls">
        <button 
          onClick={() => onUpdateQty(item._id, item.quantity - 1)}
          disabled={loading || item.quantity <= 1}
        >
          <Minus size={14} />
        </button>
        <span>{item.quantity}</span>
        <button 
          onClick={() => onUpdateQty(item._id, item.quantity + 1)}
          disabled={loading}
        >
          <Plus size={14} />
        </button>
      </div>
      <span className="subtotal">${(item.productId.price * item.quantity).toFixed(2)}</span>
      <button 
        onClick={() => onRemove(item._id)}
        disabled={loading}
        className="btn-remove"
      >
        <Trash2 size={16} />
      </button>
    </div>
  </div>
);

// Checkout Modal
const CheckoutModal = ({ isOpen, onClose, cartItems, total, onSubmit }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email) {
      alert('Please fill in all fields');
      return;
    }
    if (!email.includes('@')) {
      alert('Please enter a valid email');
      return;
    }
    setLoading(true);
    await onSubmit(name, email);
    setLoading(false);
    setName('');
    setEmail('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Checkout</h2>
          <button onClick={onClose} className="btn-close"><X size={20} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Full Name</label>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="John Doe"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="john@example.com"
            />
          </div>
          <div className="order-summary">
            <h3>Order Summary</h3>
            {cartItems.map(item => (
              <div key={item._id} className="summary-item">
                <span>{item.productId.name} × {item.quantity}</span>
                <span>${(item.productId.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="summary-total">
              <strong>Total</strong>
              <strong>${total}</strong>
            </div>
          </div>
          <button onClick={handleSubmit} disabled={loading} className="btn-primary">
            {loading ? 'Processing...' : 'Complete Purchase'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Receipt Modal
const ReceiptModal = ({ isOpen, onClose, receipt }) => {
  if (!isOpen || !receipt) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal receipt-modal" onClick={e => e.stopPropagation()}>
        <div className="receipt-header">
          <CheckCircle size={48} color="#10b981" />
          <h2>Order Confirmed!</h2>
          <p>Order #{receipt.orderId}</p>
        </div>
        <div className="receipt-body">
          <div className="receipt-info">
            <p><strong>Customer:</strong> {receipt.customerName}</p>
            <p><strong>Email:</strong> {receipt.customerEmail}</p>
            <p><strong>Date:</strong> {new Date(receipt.timestamp).toLocaleString()}</p>
          </div>
          <div className="receipt-items">
            <h3>Items</h3>
            {receipt.items.map((item, idx) => (
              <div key={idx} className="receipt-item">
                <span>{item.name} × {item.quantity}</span>
                <span>${item.subtotal}</span>
              </div>
            ))}
          </div>
          <div className="receipt-total">
            <strong>Total Paid</strong>
            <strong>${receipt.total}</strong>
          </div>
        </div>
        <button onClick={onClose} className="btn-primary btn-receipt">Close</button>
      </div>
    </div>
  );
};

// Main App
export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: '0.00' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    loadProducts();
    loadCart();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      setError('Failed to load products');
    }
  };

  const loadCart = async () => {
    try {
      const data = await api.getCart();
      setCart(data);
    } catch (err) {
      setError('Failed to load cart');
    }
  };

  const handleAddToCart = async (productId) => {
    setLoading(true);
    setError('');
    try {
      await api.addToCart(productId);
      await loadCart();
    } catch (err) {
      setError('Failed to add to cart');
    }
    setLoading(false);
  };

  const handleUpdateQty = async (itemId, newQty) => {
    if (newQty < 1) return;
    setLoading(true);
    try {
      await api.updateCartItem(itemId, newQty);
      await loadCart();
    } catch (err) {
      setError('Failed to update quantity');
    }
    setLoading(false);
  };

  const handleRemove = async (itemId) => {
    setLoading(true);
    try {
      await api.removeFromCart(itemId);
      await loadCart();
    } catch (err) {
      setError('Failed to remove item');
    }
    setLoading(false);
  };

  const handleCheckout = async (name, email) => {
    try {
      const receiptData = await api.checkout(name, email, cart.items);
      setReceipt(receiptData);
      setShowCheckout(false);
      setShowCart(false);
      await loadCart();
    } catch (err) {
      setError('Checkout failed');
    }
  };

  return (
    <div className="app">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; }
        .app { min-height: 100vh; }
        
        /* Header */
        .header { background: #1f2937; color: white; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header h1 { font-size: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }
        .cart-btn { background: #3b82f6; border: none; color: white; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem; transition: background 0.2s; }
        .cart-btn:hover { background: #2563eb; }
        .cart-badge { background: #ef4444; border-radius: 50%; padding: 2px 8px; font-size: 0.75rem; font-weight: bold; }
        
        /* Products Grid */
        .products { padding: 2rem; width: 100%; }
        .products h2 { margin-bottom: 1.5rem; color: #1f2937; max-width: 1400px; margin-left: auto; margin-right: auto; }
        .products-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; max-width: 1400px; margin: 0 auto; width: 100%; }
        .product-card { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: transform 0.2s, box-shadow 0.2s; }
        .product-card:hover { transform: translateY(-4px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .product-icon { font-size: 3rem; text-align: center; margin-bottom: 1rem; }
        .product-card h3 { font-size: 1.1rem; margin-bottom: 0.5rem; color: #1f2937; }
        .description { color: #6b7280; font-size: 0.9rem; margin-bottom: 1rem; }
        .product-footer { display: flex; justify-content: space-between; align-items: center; }
        .price { font-size: 1.25rem; font-weight: bold; color: #10b981; }
        .btn-add { background: #3b82f6; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.25rem; transition: background 0.2s; }
        .btn-add:hover:not(:disabled) { background: #2563eb; }
        .btn-add:disabled { opacity: 0.5; cursor: not-allowed; }
        
        /* Cart Sidebar */
        .cart-sidebar { position: fixed; right: 0; top: 0; height: 100vh; width: 450px; background: white; box-shadow: -4px 0 12px rgba(0,0,0,0.1); transform: translateX(100%); transition: transform 0.3s; z-index: 1000; display: flex; flex-direction: column; }
        .cart-sidebar.open { transform: translateX(0); }
        .cart-header { padding: 1.5rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
        .cart-header h2 { color: #1f2937; }
        .btn-close { background: none; border: none; cursor: pointer; padding: 0.5rem; color: #6b7280; }
        .btn-close:hover { color: #1f2937; }
        .cart-body { flex: 1; overflow-y: auto; padding: 1rem; }
        .cart-empty { text-align: center; padding: 3rem 1rem; color: #6b7280; }
        .cart-item { background: #f9fafb; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; }
        .item-info { display: flex; align-items: center; gap: 1rem; margin-bottom: 0.75rem; }
        .item-icon { font-size: 2rem; }
        .item-info h4 { color: #1f2937; font-size: 1rem; }
        .item-price { color: #6b7280; font-size: 0.9rem; }
        .item-actions { display: flex; align-items: center; justify-content: space-between; }
        .qty-controls { display: flex; align-items: center; gap: 0.5rem; background: white; border-radius: 6px; padding: 0.25rem; }
        .qty-controls button { background: none; border: 1px solid #e5e7eb; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer; }
        .qty-controls button:hover:not(:disabled) { background: #f3f4f6; }
        .qty-controls button:disabled { opacity: 0.5; cursor: not-allowed; }
        .qty-controls span { padding: 0 0.5rem; font-weight: 500; }
        .subtotal { font-weight: 600; color: #1f2937; }
        .btn-remove { background: #fee2e2; color: #dc2626; border: none; padding: 0.5rem; border-radius: 6px; cursor: pointer; transition: background 0.2s; }
        .btn-remove:hover:not(:disabled) { background: #fecaca; }
        .cart-footer { border-top: 1px solid #e5e7eb; padding: 1.5rem; }
        .cart-total { display: flex; justify-content: space-between; margin-bottom: 1rem; font-size: 1.25rem; font-weight: bold; color: #1f2937; }
        .btn-checkout { width: 100%; background: #10b981; color: white; border: none; padding: 1rem; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        .btn-checkout:hover { background: #059669; }
        
        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000; }
        .modal { background: white; border-radius: 12px; width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto; }
        .modal-header { padding: 1.5rem; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; }
        .modal-header h2 { color: #1f2937; }
        .modal-body { padding: 1.5rem; }
        .form-group { margin-bottom: 1.5rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; color: #374151; font-weight: 500; }
        .form-group input { width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 6px; font-size: 1rem; }
        .form-group input:focus { outline: none; border-color: #3b82f6; }
        .order-summary { background: #f9fafb; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; }
        .order-summary h3 { margin-bottom: 1rem; color: #1f2937; font-size: 1rem; }
        .summary-item { display: flex; justify-content: space-between; margin-bottom: 0.5rem; color: #6b7280; }
        .summary-total { display: flex; justify-content: space-between; padding-top: 0.75rem; border-top: 1px solid #e5e7eb; margin-top: 0.75rem; }
        .btn-primary { width: 100%; background: #3b82f6; color: white; border: none; padding: 1rem; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        .btn-primary:hover:not(:disabled) { background: #2563eb; }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        
        /* Receipt */
        .receipt-modal { max-width: 600px; }
        .receipt-header { text-align: center; padding: 2rem; border-bottom: 1px solid #e5e7eb; }
        .receipt-header h2 { color: #1f2937; margin: 1rem 0 0.5rem; }
        .receipt-header p { color: #6b7280; }
        .receipt-body { padding: 1.5rem; }
        .receipt-info { margin-bottom: 1.5rem; }
        .receipt-info p { margin-bottom: 0.5rem; color: #374151; }
        .receipt-items h3 { color: #1f2937; margin-bottom: 1rem; }
        .receipt-item { display: flex; justify-content: space-between; padding: 0.75rem; background: #f9fafb; border-radius: 6px; margin-bottom: 0.5rem; }
        .receipt-total { display: flex; justify-content: space-between; padding: 1rem; background: #f0fdf4; border-radius: 8px; margin-top: 1rem; font-size: 1.25rem; color: #166534; }
        .btn-receipt { margin: 0 1.5rem 1.5rem; }
        
        /* Error */
        .error { background: #fee2e2; color: #dc2626; padding: 1rem; margin: 1rem 2rem; border-radius: 8px; }
        
        /* Responsive */
        @media (max-width: 768px) {
          .cart-sidebar { width: 100%; }
          .products { padding: 1rem; }
          .products-grid { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; }
          .product-card { padding: 1rem; }
          .product-icon { font-size: 2rem; }
        }
        @media (min-width: 769px) and (max-width: 1024px) {
          .products-grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
        }
        @media (min-width: 1025px) {
          .products-grid { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
        }
      `}</style>

      {/* Header */}
      <div className="header">
        <h1><Package size={28} /> Vibe Commerce</h1>
        <button className="cart-btn" onClick={() => setShowCart(true)}>
          <ShoppingCart size={20} />
          Cart
          {cart.items.length > 0 && <span className="cart-badge">{cart.items.length}</span>}
        </button>
      </div>

      {/* Error Message */}
      {error && <div className="error">{error}</div>}

      {/* Products Grid */}
      <div className="products">
        <h2>Featured Products</h2>
        <div className="products-grid">
          {products.map(product => (
            <ProductCard 
              key={product._id}
              product={product}
              onAddToCart={handleAddToCart}
              loading={loading}
            />
          ))}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className={`cart-sidebar ${showCart ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button className="btn-close" onClick={() => setShowCart(false)}>
            <X size={24} />
          </button>
        </div>
        <div className="cart-body">
          {cart.items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingCart size={48} color="#d1d5db" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            cart.items.map(item => (
              <CartItemRow
                key={item._id}
                item={item}
                onUpdateQty={handleUpdateQty}
                onRemove={handleRemove}
                loading={loading}
              />
            ))
          )}
        </div>
        {cart.items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <span>${cart.total}</span>
            </div>
            <button className="btn-checkout" onClick={() => setShowCheckout(true)}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        cartItems={cart.items}
        total={cart.total}
        onSubmit={handleCheckout}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={!!receipt}
        onClose={() => setReceipt(null)}
        receipt={receipt}
      />
    </div>
  );
}