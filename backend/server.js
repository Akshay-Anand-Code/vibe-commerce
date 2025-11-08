// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vibe-commerce')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// Models
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: String,
  description: String,
  stock: { type: Number, default: 100 }
});

const cartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  userId: { type: String, default: 'guest' }, // Mock user for demo
  createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.model('Product', productSchema);
const CartItem = mongoose.model('CartItem', cartItemSchema);

// Seed Products (run once)
const seedProducts = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    const products = [
      { name: 'Wireless Headphones', price: 79.99, description: 'Premium sound quality', image: '🎧' },
      { name: 'Smart Watch', price: 199.99, description: 'Fitness tracking & notifications', image: '⌚' },
      { name: 'Laptop Stand', price: 49.99, description: 'Ergonomic aluminum design', image: '💻' },
      { name: 'Mechanical Keyboard', price: 129.99, description: 'RGB backlit keys', image: '⌨️' },
      { name: 'Wireless Mouse', price: 39.99, description: 'Precision tracking', image: '🖱️' },
      { name: 'USB-C Hub', price: 59.99, description: '7-in-1 connectivity', image: '🔌' },
      { name: 'Webcam HD', price: 89.99, description: '1080p video quality', image: '📹' },
      { name: 'Phone Stand', price: 24.99, description: 'Adjustable viewing angle', image: '📱' },
      { name: 'Desk Lamp', price: 44.99, description: 'LED with dimmer', image: '💡' },
      { name: 'Cable Organizer', price: 19.99, description: 'Keep desk tidy', image: '📦' }
    ];
    await Product.insertMany(products);
    console.log('✅ Products seeded');
  }
};
seedProducts();

// ============ ROUTES ============

// GET /api/products - Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// POST /api/cart - Add item to cart
app.post('/api/cart', async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    
    if (!productId || !quantity) {
      return res.status(400).json({ error: 'Product ID and quantity required' });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if item already in cart
    const existingItem = await CartItem.findOne({ productId, userId: 'guest' });
    
    if (existingItem) {
      existingItem.quantity += quantity;
      await existingItem.save();
      const populated = await CartItem.findById(existingItem._id).populate('productId');
      return res.json(populated);
    }

    // Create new cart item
    const cartItem = new CartItem({ productId, quantity, userId: 'guest' });
    await cartItem.save();
    const populated = await CartItem.findById(cartItem._id).populate('productId');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// GET /api/cart - Get cart items with total
app.get('/api/cart', async (req, res) => {
  try {
    const cartItems = await CartItem.find({ userId: 'guest' }).populate('productId');
    
    const total = cartItems.reduce((sum, item) => {
      return sum + (item.productId.price * item.quantity);
    }, 0);

    res.json({ items: cartItems, total: total.toFixed(2) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// PUT /api/cart/:id - Update cart item quantity
app.put('/api/cart/:id', async (req, res) => {
  try {
    const { quantity } = req.body;
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Valid quantity required' });
    }

    const cartItem = await CartItem.findByIdAndUpdate(
      req.params.id,
      { quantity },
      { new: true }
    ).populate('productId');

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json(cartItem);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update cart item' });
  }
});

// DELETE /api/cart/:id - Remove item from cart
app.delete('/api/cart/:id', async (req, res) => {
  try {
    const cartItem = await CartItem.findByIdAndDelete(req.params.id);
    
    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

// POST /api/checkout - Process checkout
app.post('/api/checkout', async (req, res) => {
  try {
    const { name, email, cartItems } = req.body;

    if (!name || !email || !cartItems || cartItems.length === 0) {
      return res.status(400).json({ error: 'Name, email, and cart items required' });
    }

    // Calculate total
    const total = cartItems.reduce((sum, item) => {
      return sum + (item.productId.price * item.quantity);
    }, 0);

    // Generate receipt
    const receipt = {
      orderId: `ORD-${Date.now()}`,
      customerName: name,
      customerEmail: email,
      items: cartItems.map(item => ({
        name: item.productId.name,
        quantity: item.quantity,
        price: item.productId.price,
        subtotal: (item.productId.price * item.quantity).toFixed(2)
      })),
      total: total.toFixed(2),
      timestamp: new Date().toISOString(),
      status: 'completed'
    };

    // Clear cart after checkout
    await CartItem.deleteMany({ userId: 'guest' });

    res.json(receipt);
  } catch (error) {
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});