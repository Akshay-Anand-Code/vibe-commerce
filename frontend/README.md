# Vibe Commerce - Shopping Cart Application

Full-stack e-commerce cart built with React, Node.js, Express, and MongoDB.

## Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (free tier)

## Setup Instructions

### 1. MongoDB Atlas Setup

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a free M0 cluster
3. Click "Connect" > "Connect your application"
4. Copy the connection string
5. Replace `<username>` and `<password>` with your credentials

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
nano .env
```

Add to `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vibe-commerce?retryWrites=true&w=majority
PORT=5000
```

Save and exit (Ctrl+X, Y, Enter)

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

## Running the Application

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Wait for:
```
MongoDB Connected
Products seeded
Server running on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Open browser: http://localhost:5173

## Features

- Browse products
- Add items to cart
- Update quantities
- Remove items
- Checkout flow
- Order receipt

## API Endpoints

- GET /api/products - List all products
- GET /api/cart - Get cart items
- POST /api/cart - Add item to cart
- PUT /api/cart/:id - Update quantity
- DELETE /api/cart/:id - Remove item
- POST /api/checkout - Process order

## Tech Stack

**Frontend:** React, Vite, Lucide React
**Backend:** Node.js, Express, MongoDB, Mongoose
**Database:** MongoDB Atlas

## Project Structure

```
ecom/
├── backend/
│   ├── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   └── App.jsx
    └── package.json
```

## Troubleshooting

**Backend won't start:**
- Check MongoDB connection string in `.env`
- Verify username/password are correct
- Ensure IP address is whitelisted in Atlas (use 0.0.0.0/0 for all IPs)

**Products not loading:**
- Verify backend is running on port 5000
- Check browser console for errors
- Test API: `curl http://localhost:5000/api/products`

**Port already in use:**
```bash
lsof -ti:5000
kill -9 <PID>
```

## MongoDB Atlas Network Access

In MongoDB Atlas dashboard:
1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0)
4. Confirm

## Development

Backend runs on: http://localhost:5000
Frontend runs on: http://localhost:5173

Stop servers: Ctrl+C in each terminal