# FarmDirect Backend API

A RESTful API for FarmDirect marketplace platform that connects farmers directly with traders.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Testing the API](#testing-the-api)

## ✨ Features

- **User Authentication**: JWT-based authentication with role-based access control (RBAC)
- **Three User Roles**: Farmer, Trader, and Admin with distinct permissions
- **Product Management**: CRUD operations for products with image upload support
- **Order System**: Traders can place orders, farmers can view received orders
- **Admin Dashboard**: Product approval workflow, user management, and analytics
- **File Upload**: Multi-image upload for products with validation
- **Data Validation**: Request validation using express-validator
- **Error Handling**: Centralized error handling with custom error classes
- **API Documentation**: Interactive Swagger/OpenAPI documentation

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js 5
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **Validation**: express-validator
- **API Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)
- **Password Hashing**: bcrypt

## 📦 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **pnpm** (v8 or higher) - `npm install -g pnpm`
- **MongoDB** (v6 or higher) - Running locally or MongoDB Atlas account

## 🚀 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env
   ```

## ⚙️ Configuration

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGO_URI=mongodb://localhost:27017/farmdirect

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

### Environment Variables Explained

| Variable         | Description                          | Default                              |
| ---------------- | ------------------------------------ | ------------------------------------ |
| `PORT`           | Server port number                   | 3000                                 |
| `NODE_ENV`       | Environment (development/production) | development                          |
| `MONGO_URI`      | MongoDB connection string            | mongodb://localhost:27017/farmdirect |
| `JWT_SECRET`     | Secret key for JWT signing           | (required)                           |
| `JWT_EXPIRES_IN` | JWT token expiration time            | 7d                                   |

## 🏃 Running the Application

### Development Mode (with hot reload)

```bash
pnpm dev
```

The server will start on `http://localhost:3000` with automatic restart on file changes.

### Production Mode

1. **Build the application**

   ```bash
   pnpm build
   ```

2. **Start the server**
   ```bash
   pnpm start
   ```

### Other Commands

```bash
# Lint code
pnpm lint

# Format code (if configured)
pnpm format
```

## 📚 API Documentation

Once the server is running, access the interactive API documentation at:

**Swagger UI**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

The Swagger UI provides:

- Complete API endpoint documentation
- Request/response schemas
- Try-it-out functionality to test endpoints
- Authentication support

## 🔌 API Endpoints

### Authentication Endpoints

| Method | Endpoint             | Description                       | Auth Required |
| ------ | -------------------- | --------------------------------- | ------------- |
| POST   | `/api/auth/register` | Register new user (Farmer/Trader) | No            |
| POST   | `/api/auth/login`    | Login user                        | No            |
| GET    | `/api/auth/me`       | Get current user profile          | Yes           |

### Product Endpoints

| Method | Endpoint                    | Description                           | Auth Required | Role   |
| ------ | --------------------------- | ------------------------------------- | ------------- | ------ |
| GET    | `/api/products`             | Get all approved products (paginated) | No            | Public |
| GET    | `/api/products/:id`         | Get product by ID                     | No            | Public |
| POST   | `/api/products`             | Create new product                    | Yes           | Farmer |
| GET    | `/api/products/my-products` | Get farmer's own products             | Yes           | Farmer |
| PUT    | `/api/products/:id`         | Update product                        | Yes           | Farmer |

### Order Endpoints

| Method | Endpoint               | Description                  | Auth Required | Role   |
| ------ | ---------------------- | ---------------------------- | ------------- | ------ |
| POST   | `/api/orders`          | Place new order              | Yes           | Trader |
| GET    | `/api/orders/placed`   | Get trader's placed orders   | Yes           | Trader |
| GET    | `/api/orders/received` | Get farmer's received orders | Yes           | Farmer |

### Admin Endpoints

| Method | Endpoint                          | Description            | Auth Required | Role  |
| ------ | --------------------------------- | ---------------------- | ------------- | ----- |
| GET    | `/api/admin/products/pending`     | Get pending products   | Yes           | Admin |
| PUT    | `/api/admin/products/:id/approve` | Approve product        | Yes           | Admin |
| GET    | `/api/admin/users`                | Get all users          | Yes           | Admin |
| PUT    | `/api/admin/users/:id/toggle`     | Enable/disable user    | Yes           | Admin |
| GET    | `/api/admin/analytics`            | Get platform analytics | Yes           | Admin |

## 🗄️ Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  role: String (FARMER | TRADER | ADMIN),
  phone: String,
  address: {
    state: String,
    district: String,
    pin: String
  },
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Products Collection

```javascript
{
  _id: ObjectId,
  farmerId: ObjectId (ref: User),
  name: String,
  description: String,
  category: String,
  images: [String],
  price: Number,
  priceUnit: String (per kg | per quintal | per nos),
  quantity: Number,
  status: String (PENDING | APPROVED),
  createdAt: Date,
  updatedAt: Date
}
```

### Orders Collection

```javascript
{
  _id: ObjectId,
  productId: ObjectId (ref: Product),
  farmerId: ObjectId (ref: User),
  traderId: ObjectId (ref: User),
  quantity: Number,
  totalAmount: Number,
  status: String (PENDING | CONFIRMED | COMPLETED),
  orderDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### How to Authenticate

1. **Register or Login** to get a JWT token
2. **Include the token** in the Authorization header for protected routes:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

### Token Payload

```javascript
{
  userId: string,
  role: 'FARMER' | 'TRADER' | 'ADMIN',
  iat: number,
  exp: number
}
```

### Role-Based Access Control

- **Public Routes**: No authentication required
- **Farmer Routes**: Requires authentication + FARMER role
- **Trader Routes**: Requires authentication + TRADER role
- **Admin Routes**: Requires authentication + ADMIN role

## ⚠️ Error Handling

The API uses standardized error responses with consistent formatting across all endpoints.

### Error Response Format

All error responses follow this structure:

```javascript
{
  success: false,
  message: "Error message",
  errors: [  // Optional, only for validation errors
    {
      field: "fieldName",
      message: "Field-specific error message"
    }
  ],
  stack: "Error stack trace"  // Only in development mode
}
```

### HTTP Status Codes

| Code | Description           | When Used                                       |
| ---- | --------------------- | ----------------------------------------------- |
| 200  | Success               | Successful GET, PUT requests                    |
| 201  | Created               | Successful POST requests (resource created)     |
| 400  | Bad Request           | Validation errors, invalid input                |
| 401  | Unauthorized          | Authentication required or failed               |
| 403  | Forbidden             | Insufficient permissions                        |
| 404  | Not Found             | Resource doesn't exist                          |
| 409  | Conflict              | Duplicate resource (e.g., email already exists) |
| 500  | Internal Server Error | Unexpected server errors                        |
| 503  | Service Unavailable   | Database connection failure                     |
| 504  | Gateway Timeout       | Database query timeout                          |

### Error Examples by Type

#### 1. Validation Error (400)

**Scenario**: Missing required fields or invalid input

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "name",
      "message": "Name is required"
    },
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

#### 2. Authentication Error (401)

**Scenario**: Invalid credentials, missing token, or expired token

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

```json
{
  "success": false,
  "message": "Authentication required"
}
```

```json
{
  "success": false,
  "message": "Token expired"
}
```

#### 3. Authorization Error (403)

**Scenario**: User lacks required permissions

```json
{
  "success": false,
  "message": "Insufficient permissions. FARMER role required"
}
```

#### 4. Not Found Error (404)

**Scenario**: Resource doesn't exist

```json
{
  "success": false,
  "message": "Product not found"
}
```

#### 5. Conflict Error (409)

**Scenario**: Duplicate resource

```json
{
  "success": false,
  "message": "Email already exists"
}
```

#### 6. Server Error (500)

**Scenario**: Unexpected server error

```json
{
  "success": false,
  "message": "Internal server error"
}
```

### Error Status Codes by Endpoint

#### Authentication Endpoints

**POST `/api/auth/register`**

- `201` - User registered successfully
- `400` - Validation error (missing/invalid fields)
- `409` - Email already exists
- `500` - Server error

**POST `/api/auth/login`**

- `200` - Login successful
- `401` - Invalid email or password
- `500` - Server error

**GET `/api/auth/me`**

- `200` - User profile retrieved
- `401` - Authentication required / Invalid token / Token expired
- `500` - Server error

#### Product Endpoints

**GET `/api/products`**

- `200` - Products retrieved successfully
- `500` - Server error

**GET `/api/products/:id`**

- `200` - Product retrieved successfully
- `400` - Invalid product ID format
- `404` - Product not found
- `500` - Server error

**POST `/api/products`**

- `201` - Product created successfully
- `400` - Validation error / File upload error
- `401` - Authentication required
- `403` - Insufficient permissions (FARMER role required)
- `500` - Server error

**GET `/api/products/my-products`**

- `200` - Products retrieved successfully
- `401` - Authentication required
- `403` - Insufficient permissions (FARMER role required)
- `500` - Server error

**PUT `/api/products/:id`**

- `200` - Product updated successfully
- `400` - Validation error / Invalid product ID
- `401` - Authentication required
- `403` - Insufficient permissions (not product owner)
- `404` - Product not found
- `500` - Server error

#### Order Endpoints

**POST `/api/orders`**

- `201` - Order created successfully
- `400` - Validation error (insufficient quantity, product not approved)
- `401` - Authentication required
- `403` - Insufficient permissions (TRADER role required)
- `404` - Product not found
- `500` - Server error

**GET `/api/orders/placed`**

- `200` - Orders retrieved successfully
- `401` - Authentication required
- `403` - Insufficient permissions (TRADER role required)
- `500` - Server error

**GET `/api/orders/received`**

- `200` - Orders retrieved successfully
- `401` - Authentication required
- `403` - Insufficient permissions (FARMER role required)
- `500` - Server error

#### Admin Endpoints

**GET `/api/admin/products/pending`**

- `200` - Pending products retrieved
- `401` - Authentication required
- `403` - Insufficient permissions (ADMIN role required)
- `500` - Server error

**PUT `/api/admin/products/:id/approve`**

- `200` - Product approved successfully
- `400` - Invalid product ID
- `401` - Authentication required
- `403` - Insufficient permissions (ADMIN role required)
- `404` - Product not found
- `500` - Server error

**GET `/api/admin/users`**

- `200` - Users retrieved successfully
- `401` - Authentication required
- `403` - Insufficient permissions (ADMIN role required)
- `500` - Server error

**PUT `/api/admin/users/:id/toggle`**

- `200` - User status toggled successfully
- `400` - Invalid user ID
- `401` - Authentication required
- `403` - Insufficient permissions (ADMIN role required)
- `404` - User not found
- `500` - Server error

**GET `/api/admin/analytics`**

- `200` - Analytics retrieved successfully
- `401` - Authentication required
- `403` - Insufficient permissions (ADMIN role required)
- `500` - Server error
- `503` - Database connection failure
- `504` - Query timeout

### File Upload Errors

**Scenario**: File upload validation failures

```json
{
  "success": false,
  "message": "File size exceeds maximum limit of 5 MB"
}
```

```json
{
  "success": false,
  "message": "File type not allowed. Allowed types: jpeg, jpg, png, webp"
}
```

```json
{
  "success": false,
  "message": "Maximum 5 files allowed"
}
```

### Database Errors

**Scenario**: Database connection or query issues

```json
{
  "success": false,
  "message": "Service temporarily unavailable"
}
```

```json
{
  "success": false,
  "message": "Database query timeout"
}
```

### Logging

The API includes comprehensive logging for debugging and monitoring:

- **Request Logging**: All incoming requests are logged with method, path, user ID, IP, and user agent
- **Response Logging**: Response status codes and duration are logged
- **Error Logging**: All errors are logged with full context including stack traces
- **Sensitive Data Masking**: Passwords, tokens, and secrets are automatically masked in logs
- **Log Files**:
  - `logs/error.log` - Error level logs only
  - `logs/combined.log` - All log levels
  - Automatic rotation when files reach 10MB (max 10 files retained)

**Environment Variables for Logging**:

```env
LOG_LEVEL=info          # debug, info, warn, error
LOG_DIR=logs            # Directory for log files
```

## 🧪 Testing the API

### Using Swagger UI

1. Start the server: `pnpm dev`
2. Open [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
3. Click "Authorize" and enter your JWT token
4. Try out different endpoints

### Using cURL

**Register a Farmer:**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Farmer",
    "email": "farmer@example.com",
    "password": "password123",
    "role": "FARMER",
    "phone": "1234567890",
    "address": {
      "state": "Maharashtra",
      "district": "Pune",
      "pin": "411001"
    }
  }'
```

**Login:**

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@example.com",
    "password": "password123"
  }'
```

**Get Products (Public):**

```bash
curl http://localhost:3000/api/products
```

**Create Product (Farmer):**

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <your-token>" \
  -F "name=Fresh Tomatoes" \
  -F "description=Organic tomatoes" \
  -F "category=Vegetables" \
  -F "price=50" \
  -F "priceUnit=per kg" \
  -F "quantity=100" \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.jpg"
```

### Using Postman

1. Import the API endpoints from Swagger JSON: `http://localhost:3000/api-docs/swagger.json`
2. Set up environment variables for base URL and token
3. Test all endpoints with proper authentication

### Sample Test Flow

1. **Register** a Farmer, Trader, and Admin user
2. **Login** as Farmer and get token
3. **Create** a product with images
4. **Login** as Admin
5. **Approve** the product
6. **Login** as Trader
7. **Browse** approved products
8. **Place** an order
9. **Login** as Farmer
10. **View** received orders
11. **Login** as Admin
12. **View** analytics

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── config.ts          # Environment configuration
│   │   ├── database.ts        # MongoDB connection
│   │   └── swagger.ts         # Swagger configuration
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── productController.ts
│   │   ├── orderController.ts
│   │   └── adminController.ts
│   ├── middlewares/
│   │   ├── auth.ts            # JWT authentication
│   │   ├── roleGuard.ts       # Role-based access control
│   │   ├── upload.ts          # File upload (Multer)
│   │   ├── validator.ts       # Request validation
│   │   └── errorHandler.ts    # Global error handler
│   ├── models/
│   │   ├── User.ts
│   │   ├── Product.ts
│   │   └── Order.ts
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── productRoutes.ts
│   │   ├── orderRoutes.ts
│   │   └── adminRoutes.ts
│   ├── types/
│   │   └── express.d.ts       # TypeScript type extensions
│   ├── utils/
│   │   ├── errors.ts          # Custom error classes
│   │   ├── jwt.ts             # JWT utilities
│   │   └── password.ts        # Password utilities
│   ├── app.ts                 # Express app setup
│   └── server.ts              # Server entry point
├── uploads/                   # Uploaded files (gitignored)
├── .env                       # Environment variables (gitignored)
├── .env.example               # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 🔒 Security Considerations

- Passwords are hashed using bcrypt with 10 salt rounds
- JWT tokens expire after 7 days (configurable)
- File uploads are validated for type and size
- Request validation on all endpoints
- CORS should be configured for production
- Rate limiting should be added for production
- Use HTTPS in production
- Keep JWT_SECRET secure and never commit to version control

## 🐛 Common Issues

### MongoDB Connection Error

- Ensure MongoDB is running: `mongod` or check MongoDB Atlas connection
- Verify MONGO_URI in .env file

### Port Already in Use

- Change PORT in .env file
- Or kill the process using the port: `lsof -ti:3000 | xargs kill`

### File Upload Not Working

- Check uploads directory exists and has write permissions
- Verify file size is under 5MB
- Ensure file type is jpeg, jpg, png, or webp

### JWT Token Invalid

- Token may have expired (7 days default)
- Ensure token is sent in Authorization header as "Bearer <token>"
- Check JWT_SECRET matches between token generation and verification

## 📝 License

This project is part of the FarmDirect platform.

## 👥 Support

For issues and questions, please create an issue in the repository.
