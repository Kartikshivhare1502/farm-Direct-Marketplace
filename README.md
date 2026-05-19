# 🌾 FarmDirect - Marketplace Platform

A full-stack marketplace platform connecting farmers directly with traders, eliminating middlemen for better prices and fresher produce.

## 📋 Project Status

### ✅ Backend: **100% Complete**

All backend features are implemented, tested, and fully documented.

### ⏳ Frontend: **Not Started**

Ready to begin implementation using the completed backend API.

---

## 🚀 Quick Start

### Backend Setup

```bash
# Navigate to backend
cd backend

# Follow the quick start guide
cat START_HERE.md

# Or just run:
pnpm install
cp .env.example .env
# Edit .env with your MongoDB URI
pnpm dev

# Access API documentation
open http://localhost:3000/api-docs
```

**📖 New to the project? Start here:** [backend/START_HERE.md](backend/START_HERE.md)

### Test the API

```bash
# Run automated test script
cd backend
./test-api.sh
```

---

## 📚 Documentation

### Backend Documentation

| Document                | Description                                            | Location                                         |
| ----------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| **README.md**           | Complete API documentation, setup guide, and reference | [backend/README.md](backend/README.md)           |
| **QUICKSTART.md**       | 5-minute quick start guide with examples               | [backend/QUICKSTART.md](backend/QUICKSTART.md)   |
| **API_SUMMARY.md**      | Complete API reference with all endpoints              | [backend/API_SUMMARY.md](backend/API_SUMMARY.md) |
| **Swagger UI**          | Interactive API documentation                          | http://localhost:3000/api-docs                   |
| **BACKEND_COMPLETE.md** | Implementation status and summary                      | [BACKEND_COMPLETE.md](BACKEND_COMPLETE.md)       |

### Spec Documentation

| Document         | Description                                    | Location                                                                                                 |
| ---------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Requirements** | Detailed requirements with acceptance criteria | [.kiro/specs/farmdirect-marketplace/requirements.md](.kiro/specs/farmdirect-marketplace/requirements.md) |
| **Design**       | System architecture and design decisions       | [.kiro/specs/farmdirect-marketplace/design.md](.kiro/specs/farmdirect-marketplace/design.md)             |
| **Tasks**        | Implementation task list                       | [.kiro/specs/farmdirect-marketplace/tasks.md](.kiro/specs/farmdirect-marketplace/tasks.md)               |

---

## 🎯 Features

### User Roles

- **Farmers**: List produce with photos, pricing, and quantity
- **Traders**: Browse approved listings and place orders
- **Admins**: Verify listings, manage users, and view analytics

### Core Features

- ✅ JWT-based authentication with role-based access control
- ✅ Product management with multi-image upload
- ✅ Product approval workflow (PENDING → APPROVED)
- ✅ Order placement and management
- ✅ Admin dashboard with analytics
- ✅ User management
- ✅ Platform analytics and reporting

---

## 🛠 Tech Stack

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js 5
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **Validation**: express-validator
- **API Docs**: Swagger/OpenAPI

### Frontend (Planned)

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Routing**: React Router 7
- **UI Library**: Shadcn UI (Radix primitives)
- **Styling**: Tailwind CSS 4

---

## 📡 API Endpoints

### Authentication

```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user
```

### Products

```
GET    /api/products              - Browse approved products (public)
GET    /api/products/:id          - Get product details (public)
POST   /api/products              - Create product (Farmer)
GET    /api/products/my-products  - Get own products (Farmer)
PUT    /api/products/:id          - Update product (Farmer)
```

### Orders

```
POST   /api/orders         - Place order (Trader)
GET    /api/orders/placed  - Get placed orders (Trader)
GET    /api/orders/received  - Get received orders (Farmer)
```

### Admin

```
GET    /api/admin/products/pending      - Get pending products
PUT    /api/admin/products/:id/approve  - Approve product
GET    /api/admin/users                 - Get all users
PUT    /api/admin/users/:id/toggle      - Enable/disable user
GET    /api/admin/analytics             - Get platform analytics
```

**Total: 16 API endpoints** - All documented in Swagger UI

---

## 🔄 Complete Workflow

```
1. FARMER registers and creates product
   └─> Product status: PENDING

2. ADMIN reviews and approves product
   └─> Product status: APPROVED

3. TRADER browses approved products
   └─> Views product details with farmer info

4. TRADER places order
   └─> Order created with calculated total amount

5. FARMER views received orders
   └─> Sees trader details and order information

6. ADMIN views analytics
   └─> Platform stats, revenue, top products
```

---

## 🗄️ Database Schema

### Users

```javascript
{
  name, email, password (hashed),
  role: FARMER | TRADER | ADMIN,
  phone, address: { state, district, pin },
  isVerified, createdAt, updatedAt
}
```

### Products

```javascript
{
  farmerId, name, description, category,
  images[], price, priceUnit, quantity,
  status: PENDING | APPROVED,
  createdAt, updatedAt
}
```

### Orders

```javascript
{
  productId, farmerId, traderId,
  quantity, totalAmount,
  status: PENDING | CONFIRMED | COMPLETED,
  orderDate, createdAt, updatedAt
}
```

---

## 🧪 Testing

### Interactive Testing (Swagger UI)

1. Start server: `pnpm dev`
2. Open: http://localhost:3000/api-docs
3. Click "Authorize" and enter JWT token
4. Try any endpoint with "Try it out"

### Automated Testing

```bash
cd backend
./test-api.sh
```

Tests all 16 endpoints with complete workflow validation.

### Manual Testing (cURL)

See [QUICKSTART.md](backend/QUICKSTART.md) for detailed cURL examples.

---

## 📊 Project Structure

```
farmdirect/
├── backend/                    # Backend API (Complete)
│   ├── src/
│   │   ├── config/            # Configuration
│   │   ├── controllers/       # Request handlers
│   │   ├── middlewares/       # Express middlewares
│   │   ├── models/            # Mongoose models
│   │   ├── routes/            # API routes with Swagger docs
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Utilities
│   │   ├── app.ts             # Express app
│   │   └── server.ts          # Server entry
│   ├── uploads/               # Uploaded files
│   ├── README.md              # Complete documentation
│   ├── QUICKSTART.md          # Quick start guide
│   ├── API_SUMMARY.md         # API reference
│   └── test-api.sh            # Test script
│
├── frontend/                   # Frontend app (To be implemented)
│   └── (React + Vite + Shadcn UI)
│
├── .kiro/specs/               # Project specifications
│   └── farmdirect-marketplace/
│       ├── requirements.md    # Requirements
│       ├── design.md          # Design document
│       └── tasks.md           # Implementation tasks
│
├── plan.md                    # Original project plan
├── BACKEND_COMPLETE.md        # Backend completion summary
└── README.md                  # This file
```

---

## 🔐 Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT authentication with 7-day expiration
- ✅ Role-based access control (RBAC)
- ✅ Input validation and sanitization
- ✅ File upload validation (type, size)
- ✅ MongoDB injection prevention
- ✅ Error handling without exposing internals

---

## 🎨 API Documentation

### Swagger UI (Interactive)

**URL**: http://localhost:3000/api-docs

Features:

- Complete endpoint documentation
- Request/response schemas
- Try-it-out functionality
- Authentication support
- Example requests and responses

### OpenAPI JSON

**URL**: http://localhost:3000/api-docs/swagger.json

Can be imported into:

- Postman
- Insomnia
- API testing tools

---

## 🚀 Next Steps

### For Testing & Verification

1. ✅ Start backend server
2. ✅ Open Swagger UI
3. ✅ Run automated tests
4. ✅ Test complete workflow
5. ✅ Verify all endpoints

### For Frontend Development

1. 📖 Review API documentation
2. 📖 Understand authentication flow
3. 📖 Review data models
4. 🎯 **Start implementing frontend**
5. 🔌 Integrate with backend APIs

### For Production Deployment

1. ⚠️ Configure production environment
2. ⚠️ Set up MongoDB Atlas
3. ⚠️ Configure CORS
4. ⚠️ Add rate limiting
5. ⚠️ Set up HTTPS
6. ⚠️ Configure cloud file storage
7. ⚠️ Add monitoring and logging

---

## 📞 Getting Help

### Documentation

- **Backend README**: [backend/README.md](backend/README.md)
- **Quick Start**: [backend/QUICKSTART.md](backend/QUICKSTART.md)
- **API Reference**: [backend/API_SUMMARY.md](backend/API_SUMMARY.md)
- **Swagger UI**: http://localhost:3000/api-docs

### Common Issues

See [backend/README.md#common-issues](backend/README.md#common-issues) for troubleshooting.

---

## 📝 Environment Setup

### Backend Environment Variables

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/farmdirect

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

See [backend/.env.example](backend/.env.example) for complete template.

---

## ✨ Summary

### What's Complete

- ✅ **Backend API**: Fully functional with 16 endpoints
- ✅ **Authentication**: JWT with role-based access
- ✅ **Database**: MongoDB with 3 collections
- ✅ **File Upload**: Multi-image support
- ✅ **Documentation**: Comprehensive guides + Swagger
- ✅ **Testing**: Automated test script
- ✅ **Error Handling**: Centralized and robust
- ✅ **Validation**: Request and data validation

### What's Next

- 🎯 **Frontend Development**: React + Vite + Shadcn UI
- 🎯 **Integration**: Connect frontend to backend APIs
- 🎯 **Testing**: End-to-end testing
- 🎯 **Deployment**: Production deployment

---

## 🎉 Ready to Build!

The FarmDirect backend is **complete, tested, and documented**. You can now:

1. ✅ Test the API using Swagger UI
2. ✅ Review all documentation
3. ✅ Run automated tests
4. 🚀 **Start building the frontend!**

**Happy coding! 🌾**

---

## 📄 License

This project is part of the FarmDirect platform.

## 👥 Contributors

Built with ❤️ for connecting farmers and traders directly.
