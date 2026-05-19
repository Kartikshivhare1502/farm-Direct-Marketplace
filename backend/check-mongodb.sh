#!/bin/bash

# Check if MongoDB is running
echo "🔍 Checking MongoDB connection..."

# Try to connect to MongoDB
if mongosh --eval "db.version()" > /dev/null 2>&1; then
    echo "✅ MongoDB is running!"
    mongosh --eval "db.version()" | grep "version"
else
    echo "❌ MongoDB is not running or not accessible"
    echo ""
    echo "To start MongoDB:"
    echo "  - macOS (Homebrew): brew services start mongodb-community"
    echo "  - Linux: sudo systemctl start mongod"
    echo "  - Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas"
    echo ""
    echo "Update your .env file with the MongoDB connection string:"
    echo "  MONGO_URI=mongodb://localhost:27017/farmdirect"
    echo "  or"
    echo "  MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/farmdirect"
    exit 1
fi
