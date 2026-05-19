# MongoDB Setup Guide

You have two options for MongoDB: **Local** (easier for development) or **Cloud** (MongoDB Atlas).

## Option 1: Local MongoDB (Recommended for Development)

### macOS (Homebrew)

```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify it's running
mongosh --eval "db.version()"
```

### Linux (Ubuntu/Debian)

```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify it's running
mongosh --eval "db.version()"
```

### Windows

1. Download MongoDB from: https://www.mongodb.com/try/download/community
2. Run the installer
3. MongoDB will start automatically as a service

### Update .env

```env
MONGO_URI=mongodb://localhost:27017/farmdirect
```

---

## Option 2: MongoDB Atlas (Cloud)

### Step 1: Create Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free account
3. Create a new cluster (Free tier M0 is fine)

### Step 2: Create Database User

1. Click "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Set username and password (save these!)
5. Set role to "Atlas admin" or "Read and write to any database"
6. Click "Add User"

### Step 3: Whitelist Your IP

**This is the issue you're facing!**

1. Click "Network Access" in left sidebar
2. Click "Add IP Address"
3. Choose one:
   - **"Add Current IP Address"** (recommended)
   - **"Allow Access from Anywhere"** (0.0.0.0/0) - ⚠️ Only for development!
4. Click "Confirm"
5. **Wait 1-2 minutes** for changes to apply

### Step 4: Get Connection String

1. Click "Database" in left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `farmdirect`

Example:

```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/farmdirect?retryWrites=true&w=majority
```

### Step 5: Update .env

```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/farmdirect?retryWrites=true&w=majority
```

---

## Verify Connection

After setting up MongoDB, test the connection:

```bash
# Check if MongoDB is accessible
./check-mongodb.sh

# Or start the server
pnpm dev
```

You should see:

```
MongoDB connected successfully
Server running on port 3000
```

---

## Troubleshooting

### "Could not connect to any servers" (MongoDB Atlas)

**Problem**: Your IP is not whitelisted

**Solution**:

1. Go to MongoDB Atlas → Network Access
2. Add your current IP address
3. Wait 1-2 minutes
4. Try again

### "Connection refused" (Local MongoDB)

**Problem**: MongoDB is not running

**Solution**:

```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Check status
mongosh --eval "db.version()"
```

### "Authentication failed"

**Problem**: Wrong username/password in connection string

**Solution**:

1. Check your MongoDB Atlas database user credentials
2. Make sure password doesn't contain special characters (or URL encode them)
3. Update MONGO_URI in .env

### "Database name not specified"

**Problem**: Missing database name in connection string

**Solution**:
Add `/farmdirect` before the query parameters:

```
mongodb+srv://user:pass@cluster.mongodb.net/farmdirect?retryWrites=true
```

---

## Quick Commands

```bash
# Check MongoDB connection
./check-mongodb.sh

# Connect to local MongoDB
mongosh farmdirect

# View databases
show dbs

# View collections
show collections

# Count documents
db.users.countDocuments()
db.products.countDocuments()
db.orders.countDocuments()

# View data
db.users.find().pretty()
```

---

## Recommendation

For **development**: Use **Local MongoDB** (faster, no internet required)

For **production**: Use **MongoDB Atlas** (managed, scalable, backups)

---

## Need Help?

- MongoDB Atlas Docs: https://www.mongodb.com/docs/atlas/
- MongoDB Installation: https://www.mongodb.com/docs/manual/installation/
- Connection String Format: https://www.mongodb.com/docs/manual/reference/connection-string/
