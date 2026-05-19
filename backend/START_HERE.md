# 🚀 Start Here - FarmDirect Backend

## Quick Start (3 Steps)

### Step 1: Install Dependencies ✅

```bash
pnpm install
```

### Step 2: Setup Environment ⚙️

```bash
# Copy environment template
cp .env.example .env

# Edit .env file (use nano, vim, or your editor)
nano .env
```

**Minimum required in .env:**

```env
MONGO_URI=mongodb://localhost:27017/farmdirect
JWT_SECRET=your-super-secret-key-change-this
```

### Step 3: Start the Server 🚀

```bash
pnpm dev
```

You should see:

```
MongoDB connected successfully
Server running on port 3000
Environment: development
```

## ✅ Verify It's Working

Open your browser: **http://localhost:3000**

You should see:

```json
{
  "message": "FarmDirect API",
  "version": "1.0.0",
  "documentation": "/api-docs"
}
```

## 📚 Next: Test the API

### Option 1: Swagger UI (Recommended)

Open: **http://localhost:3000/api-docs**

- Interactive API documentation
- Try all endpoints
- No command line needed!

### Option 2: Automated Test Script

```bash
./test-api.sh
```

Tests all 16 endpoints automatically.

### Option 3: Manual Testing

See [QUICKSTART.md](./QUICKSTART.md) for cURL examples.

## ❌ Troubleshooting

### "MongoDB connection error"

**Problem**: MongoDB is not running or IP not whitelisted (Atlas)

**📖 See detailed guide: [MONGODB_SETUP.md](./MONGODB_SETUP.md)**

**Quick fixes:**

```bash
# Option 1: Use local MongoDB
brew services start mongodb-community
# Update .env: MONGO_URI=mongodb://localhost:27017/farmdirect

# Option 2: MongoDB Atlas
# 1. Go to Atlas → Network Access
# 2. Add your current IP address
# 3. Wait 1-2 minutes
# 4. Try again
```

### "Port 3000 already in use"

**Problem**: Another app is using port 3000

**Solution**:

```bash
# Option 1: Change port in .env
PORT=3001

# Option 2: Kill process on port 3000
lsof -ti:3000 | xargs kill
```

### "Module not found" errors

**Problem**: Dependencies not installed

**Solution**:

```bash
# Clean install
rm -rf node_modules
pnpm install
```

### "JWT_SECRET not defined"

**Problem**: Environment variables not loaded

**Solution**:

```bash
# Make sure .env file exists
cp .env.example .env

# Edit and add JWT_SECRET
nano .env
```

## 📖 Full Documentation

- **README.md** - Complete documentation
- **QUICKSTART.md** - Quick testing guide
- **API_SUMMARY.md** - All endpoints reference
- **Swagger UI** - http://localhost:3000/api-docs

## 🎯 What's Next?

Once the server is running:

1. ✅ Test API with Swagger UI
2. ✅ Run automated tests
3. ✅ Review documentation
4. 🚀 Start building frontend!

## 💡 Quick Commands

```bash
# Development (with hot reload)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run tests
./test-api.sh

# Check MongoDB
./check-mongodb.sh

# Lint code
pnpm lint
```

## 🆘 Need Help?

1. Check [README.md](./README.md) for detailed docs
2. Check [QUICKSTART.md](./QUICKSTART.md) for examples
3. Check [API_SUMMARY.md](./API_SUMMARY.md) for API reference
4. Open Swagger UI for interactive docs

## ✨ You're Ready!

If you see "Server running on port 3000", you're all set! 🎉

Open http://localhost:3000/api-docs and start exploring the API.
