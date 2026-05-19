# Creating Admin Users

Admin users cannot be created through the public registration API for security reasons. Here's how to create admin users:

## Method 1: Using MongoDB Shell (Recommended)

### Step 1: Register as Farmer/Trader First

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@farmdirect.com",
    "password": "securepassword123",
    "role": "FARMER",
    "phone": "1234567890",
    "address": {
      "state": "Maharashtra",
      "district": "Mumbai",
      "pin": "400001"
    }
  }'
```

### Step 2: Connect to MongoDB

```bash
mongosh farmdirect
```

### Step 3: Update User Role to ADMIN

```javascript
// Find the user
db.users.findOne({ email: "admin@farmdirect.com" });

// Update role to ADMIN
db.users.updateOne(
  { email: "admin@farmdirect.com" },
  { $set: { role: "ADMIN" } },
);

// Verify the change
db.users.findOne({ email: "admin@farmdirect.com" });
```

### Step 4: Login to Get Admin Token

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@farmdirect.com",
    "password": "securepassword123"
  }'
```

Save the token from the response!

## Method 2: Direct Database Insert

### Using MongoDB Shell

```javascript
// Connect to database
mongosh farmdirect

// Insert admin user directly (password will need to be hashed)
// First, generate a hashed password using bcrypt
// For password "admin123", bcrypt hash with 10 rounds:

db.users.insertOne({
  name: "Admin User",
  email: "admin@farmdirect.com",
  password: "$2b$10$YourHashedPasswordHere", // Use bcrypt to generate this
  role: "ADMIN",
  phone: "1234567890",
  address: {
    state: "Maharashtra",
    district: "Mumbai",
    pin: "400001"
  },
  isVerified: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

**Note:** You'll need to hash the password first. Use Method 1 instead (easier).

## Method 3: Using MongoDB Compass (GUI)

1. Open MongoDB Compass
2. Connect to your database
3. Navigate to `farmdirect` database → `users` collection
4. Find the user you want to make admin
5. Click "Edit Document"
6. Change `role` field from `"FARMER"` or `"TRADER"` to `"ADMIN"`
7. Click "Update"

## Method 4: Create Admin Seed Script

Create a script to seed admin users:

```javascript
// scripts/createAdmin.js
import mongoose from "mongoose";
import User from "../src/models/User.js";
import config from "../src/config/config.js";

async function createAdmin() {
  await mongoose.connect(config.mongoUri);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@farmdirect.com",
    password: "admin123", // Will be hashed by pre-save hook
    role: "ADMIN",
    phone: "1234567890",
    address: {
      state: "Maharashtra",
      district: "Mumbai",
      pin: "400001",
    },
    isVerified: true,
  });

  console.log("Admin created:", admin.email);
  process.exit(0);
}

createAdmin().catch(console.error);
```

Run it:

```bash
node scripts/createAdmin.js
```

## Verify Admin User

### Check in Database

```javascript
mongosh farmdirect
db.users.find({ role: "ADMIN" })
```

### Test Admin Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@farmdirect.com",
    "password": "your-password"
  }'
```

### Test Admin Endpoint

```bash
# Get pending products (admin only)
curl -X GET http://localhost:3000/api/admin/products/pending \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## Security Best Practices

1. **Never expose admin creation endpoint publicly**
2. **Use strong passwords for admin accounts**
3. **Limit number of admin users**
4. **Regularly audit admin actions**
5. **Use environment-specific admin accounts**
6. **Enable 2FA for admin accounts (future enhancement)**

## Quick Reference

```bash
# Method 1 (Recommended): Register → Update Role
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Admin","email":"admin@test.com","password":"admin123","role":"FARMER","phone":"1234567890","address":{"state":"MH","district":"Pune","pin":"411001"}}'

mongosh farmdirect --eval 'db.users.updateOne({email:"admin@test.com"}, {$set:{role:"ADMIN"}})'

curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@test.com","password":"admin123"}'
```

## Troubleshooting

### "User not found" after updating role

- Make sure you're using the correct email
- Check the database to verify the update: `db.users.findOne({email: "admin@test.com"})`

### "Invalid token" when using admin endpoints

- Login again after changing role to get a new token with ADMIN role
- Old tokens still have the old role

### Can't connect to MongoDB

- Make sure MongoDB is running
- Check connection string in .env
- See [MONGODB_SETUP.md](./MONGODB_SETUP.md)

## Production Considerations

For production:

1. Create admin users manually before deployment
2. Use secure password management
3. Store admin credentials securely (not in code)
4. Implement admin invitation system
5. Add audit logging for admin actions
6. Consider multi-factor authentication

---

**Recommended Approach:** Use Method 1 (Register → Update Role) for development and testing.
