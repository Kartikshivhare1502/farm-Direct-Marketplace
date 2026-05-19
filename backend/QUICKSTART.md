# FarmDirect API - Quick Start Guide

Get the FarmDirect API up and running in 5 minutes!

## 🚀 Quick Setup

### 1. Install Dependencies

```bash
cd backend
pnpm install
```

### 2. Setup MongoDB

**Option A: Local MongoDB**

```bash
# Start MongoDB
mongod
```

**Option B: MongoDB Atlas (Cloud)**

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update MONGO_URI in .env

### 3. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env file
nano .env
```

Minimum required configuration:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/farmdirect
JWT_SECRET=your-super-secret-key-change-this
```

### 4. Start the Server

```bash
pnpm dev
```

You should see:

```
MongoDB connected successfully
Server running on port 3000
Environment: development
```

### 5. Access API Documentation

Open your browser: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## 🎯 Test the API in 2 Minutes

### Step 1: Register a Farmer

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Farmer",
    "email": "farmer@test.com",
    "password": "password123",
    "role": "FARMER",
    "phone": "9876543210",
    "address": {
      "state": "Maharashtra",
      "district": "Pune",
      "pin": "411001"
    }
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the token!** You'll need it for authenticated requests.

### Step 2: Create a Product

Replace `<FARMER_TOKEN>` with the token from Step 1:

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <FARMER_TOKEN>" \
  -F "name=Fresh Tomatoes" \
  -F "description=Organic red tomatoes from my farm" \
  -F "category=Vegetables" \
  -F "price=50" \
  -F "priceUnit=per kg" \
  -F "quantity=100"
```

**Response:**

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "product": {
      "_id": "...",
      "name": "Fresh Tomatoes",
      "status": "PENDING",
      ...
    }
  }
}
```

### Step 3: Register an Admin

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@test.com",
    "password": "admin123",
    "role": "ADMIN",
    "phone": "1234567890",
    "address": {
      "state": "Maharashtra",
      "district": "Mumbai",
      "pin": "400001"
    }
  }'
```

**Note:** In production, you should manually create admin users in the database with role "ADMIN".

### Step 4: Approve the Product

Replace `<ADMIN_TOKEN>` and `<PRODUCT_ID>`:

```bash
# Get pending products
curl -X GET http://localhost:3000/api/admin/products/pending \
  -H "Authorization: Bearer <ADMIN_TOKEN>"

# Approve a product
curl -X PUT http://localhost:3000/api/admin/products/<PRODUCT_ID>/approve \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

### Step 5: Register a Trader

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Trader",
    "email": "trader@test.com",
    "password": "password123",
    "role": "TRADER",
    "phone": "9988776655",
    "address": {
      "state": "Maharashtra",
      "district": "Pune",
      "pin": "411002"
    }
  }'
```

### Step 6: Browse Products

```bash
# Public endpoint - no auth required
curl http://localhost:3000/api/products
```

### Step 7: Place an Order

Replace `<TRADER_TOKEN>` and `<PRODUCT_ID>`:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer <TRADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "<PRODUCT_ID>",
    "quantity": 10
  }'
```

### Step 8: View Orders

**As Trader (placed orders):**

```bash
curl http://localhost:3000/api/orders/placed \
  -H "Authorization: Bearer <TRADER_TOKEN>"
```

**As Farmer (received orders):**

```bash
curl http://localhost:3000/api/orders/received \
  -H "Authorization: Bearer <FARMER_TOKEN>"
```

### Step 9: View Analytics

```bash
curl http://localhost:3000/api/admin/analytics \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## 🎨 Using Swagger UI (Easier!)

1. Open [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
2. Click on any endpoint to expand it
3. Click "Try it out"
4. Fill in the parameters
5. For authenticated endpoints:
   - Click "Authorize" button at top
   - Enter: `Bearer <your-token>`
   - Click "Authorize"
6. Click "Execute"

## 📊 Complete User Flow Example

Here's a complete workflow from registration to order:

```bash
# 1. Register Farmer
FARMER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Farmer",
    "email": "farmer@test.com",
    "password": "password123",
    "role": "FARMER",
    "phone": "9876543210",
    "address": {"state": "Maharashtra", "district": "Pune", "pin": "411001"}
  }')

FARMER_TOKEN=$(echo $FARMER_RESPONSE | jq -r '.data.token')
echo "Farmer Token: $FARMER_TOKEN"

# 2. Create Product
PRODUCT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer $FARMER_TOKEN" \
  -F "name=Fresh Tomatoes" \
  -F "description=Organic tomatoes" \
  -F "category=Vegetables" \
  -F "price=50" \
  -F "priceUnit=per kg" \
  -F "quantity=100")

PRODUCT_ID=$(echo $PRODUCT_RESPONSE | jq -r '.data.product._id')
echo "Product ID: $PRODUCT_ID"

# 3. Register Admin
ADMIN_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@test.com",
    "password": "admin123",
    "role": "ADMIN",
    "phone": "1234567890",
    "address": {"state": "Maharashtra", "district": "Mumbai", "pin": "400001"}
  }')

ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | jq -r '.data.token')
echo "Admin Token: $ADMIN_TOKEN"

# 4. Approve Product
curl -s -X PUT http://localhost:3000/api/admin/products/$PRODUCT_ID/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 5. Register Trader
TRADER_RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Trader",
    "email": "trader@test.com",
    "password": "password123",
    "role": "TRADER",
    "phone": "9988776655",
    "address": {"state": "Maharashtra", "district": "Pune", "pin": "411002"}
  }')

TRADER_TOKEN=$(echo $TRADER_RESPONSE | jq -r '.data.token')
echo "Trader Token: $TRADER_TOKEN"

# 6. Place Order
curl -s -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TRADER_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"productId\": \"$PRODUCT_ID\", \"quantity\": 10}"

# 7. View Analytics
curl -s http://localhost:3000/api/admin/analytics \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq
```

## 🔍 Verify Everything Works

### Check Database

```bash
# Connect to MongoDB
mongosh farmdirect

# View collections
show collections

# Count documents
db.users.countDocuments()
db.products.countDocuments()
db.orders.countDocuments()

# View users
db.users.find().pretty()
```

### Check API Health

```bash
# Root endpoint
curl http://localhost:3000/

# Should return:
{
  "message": "FarmDirect API",
  "version": "1.0.0",
  "documentation": "/api-docs"
}
```

## 🐛 Troubleshooting

### Server won't start

```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill process if needed
kill -9 <PID>

# Or use different port in .env
PORT=3001
```

### MongoDB connection failed

```bash
# Check if MongoDB is running
pgrep mongod

# Start MongoDB
mongod

# Or check MongoDB Atlas connection string
```

### "Unauthorized" errors

- Make sure you're including the token in Authorization header
- Format: `Authorization: Bearer <token>`
- Token might be expired (7 days default)
- Login again to get a new token

### File upload fails

```bash
# Create uploads directory
mkdir -p uploads/products

# Check permissions
chmod 755 uploads
```

## 📚 Next Steps

1. ✅ API is running
2. ✅ Test basic endpoints
3. 📖 Read full [README.md](./README.md) for detailed documentation
4. 🎨 Explore Swagger UI at [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
5. 🧪 Test all user roles and workflows
6. 🚀 Start building the frontend!

## 💡 Pro Tips

- Use Swagger UI for easy testing - it's interactive!
- Save tokens in environment variables for easier testing
- Use Postman or Insomnia for more complex API testing
- Check MongoDB Compass to visualize your data
- Enable MongoDB logging to debug queries
- Use `pnpm dev` for development (auto-reload)
- Use `pnpm build && pnpm start` for production testing

## 🎉 You're Ready!

Your FarmDirect API is now running and ready for development. Happy coding! 🚀
