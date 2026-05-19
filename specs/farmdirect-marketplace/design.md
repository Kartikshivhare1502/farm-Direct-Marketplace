# Design Document

## Overview

FarmDirect is a full-stack marketplace application built with React + Vite on the frontend and Express.js + TypeScript on the backend, using MongoDB for data persistence. The architecture follows a traditional client-server model with JWT-based authentication and role-based access control (RBAC). The system supports three user roles (Farmer, Trader, Admin) with distinct UI experiences and API permissions.

The design prioritizes simplicity for the MVP while maintaining extensibility for future enhancements. Key design decisions include:

- Monolithic backend architecture for simplicity
- Local file storage for product images (easily upgradeable to cloud storage)
- Fixed-price direct purchase model (no negotiation)
- Role-based route protection on both frontend and backend
- Shadcn UI components for consistent, accessible design

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Public Pages │  │ Role-Based   │  │ Shared       │      │
│  │ - Login      │  │ Dashboards   │  │ Components   │      │
│  │ - Register   │  │ - Farmer     │  │ - UI Library │      │
│  └──────────────┘  │ - Trader     │  │ - Auth       │      │
│                    │ - Admin      │  │ - API Client │      │
│                    └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                         HTTP/REST
                              │
┌─────────────────────────────────────────────────────────────┐
│                  Backend (Express.js + TypeScript)           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth         │  │ Products     │  │ Orders       │      │
│  │ Middleware   │  │ Routes       │  │ Routes       │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Admin        │  │ File Upload  │  │ Error        │      │
│  │ Routes       │  │ (Multer)     │  │ Handler      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                          MongoDB
                              │
┌─────────────────────────────────────────────────────────────┐
│                      Database (MongoDB)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ users        │  │ products     │  │ orders       │      │
│  │ Collection   │  │ Collection   │  │ Collection   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**

- React 19 with TypeScript for type safety
- Vite 7 for fast development and optimized builds
- React Router 7 for client-side routing with role-based guards
- Shadcn UI (Radix primitives) for accessible components
- Tailwind CSS 4 for utility-first styling
- Lucide React for icons

**Backend:**

- Express.js 5 with TypeScript
- MongoDB with Mongoose ODM for data modeling
- JWT (jsonwebtoken) for stateless authentication
- Multer for multipart/form-data file uploads
- bcrypt for password hashing
- express-validator for request validation

**Development Tools:**

- tsx/nodemon for backend hot reload
- ESLint + Prettier for code quality
- dotenv for environment configuration

## Components and Interfaces

### Frontend Component Structure

```
src/
├── components/
│   ├── ui/                      # Shadcn UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── form.tsx
│   │   ├── table.tsx
│   │   ├── badge.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── layout/
│   │   ├── Navbar.tsx           # Role-aware navigation
│   │   ├── Sidebar.tsx          # Dashboard sidebar
│   │   └── Layout.tsx           # Main layout wrapper
│   └── shared/
│       ├── ProtectedRoute.tsx   # Route guard component
│       ├── ProductCard.tsx      # Reusable product display
│       └── LoadingSpinner.tsx   # Loading states
├── pages/
│   ├── auth/
│   │   ├── Login.tsx
│   │   └── Register.tsx
│   ├── farmer/
│   │   ├── FarmerDashboard.tsx
│   │   ├── MyProducts.tsx
│   │   ├── AddProduct.tsx
│   │   └── FarmerOrders.tsx
│   ├── trader/
│   │   ├── TraderDashboard.tsx
│   │   ├── BrowseProducts.tsx
│   │   ├── ProductDetails.tsx
│   │   └── TraderOrders.tsx
│   └── admin/
│       ├── AdminDashboard.tsx
│       ├── PendingApprovals.tsx
│       ├── UserManagement.tsx
│       └── Reports.tsx
├── services/
│   ├── api.ts                   # Axios instance with interceptors
│   ├── authService.ts           # Auth API calls
│   ├── productService.ts        # Product API calls
│   ├── orderService.ts          # Order API calls
│   └── adminService.ts          # Admin API calls
├── context/
│   └── AuthContext.tsx          # Global auth state
├── hooks/
│   ├── useAuth.ts               # Auth hook
│   └── useApi.ts                # API call hook with loading states
├── types/
│   ├── user.ts
│   ├── product.ts
│   └── order.ts
└── lib/
    └── utils.ts                 # cn() helper and utilities
```

### Backend Component Structure

```
src/
├── config/
│   ├── config.ts                # Environment configuration
│   └── database.ts              # MongoDB connection
├── models/
│   ├── User.ts                  # User schema and model
│   ├── Product.ts               # Product schema and model
│   └── Order.ts                 # Order schema and model
├── controllers/
│   ├── authController.ts        # Auth logic
│   ├── productController.ts     # Product CRUD logic
│   ├── orderController.ts       # Order logic
│   └── adminController.ts       # Admin operations
├── middlewares/
│   ├── auth.ts                  # JWT verification
│   ├── roleGuard.ts             # Role-based access control
│   ├── upload.ts                # Multer configuration
│   ├── validator.ts             # Request validation
│   └── errorHandler.ts          # Global error handler
├── routes/
│   ├── authRoutes.ts
│   ├── productRoutes.ts
│   ├── orderRoutes.ts
│   └── adminRoutes.ts
├── utils/
│   ├── jwt.ts                   # JWT generation/verification
│   ├── password.ts              # Password hashing
│   └── response.ts              # Standardized API responses
├── types/
│   ├── express.d.ts             # Extended Express types
│   └── index.ts                 # Shared types
├── app.ts                       # Express app setup
└── server.ts                    # Server entry point
```

### API Endpoints Design

**Authentication Routes (`/api/auth`)**

```
POST   /api/auth/register        # Register new user
POST   /api/auth/login           # Login and get JWT
GET    /api/auth/me              # Get current user profile
```

**Product Routes (`/api/products`)**

```
GET    /api/products             # Get all approved products (public)
GET    /api/products/:id         # Get single product details
POST   /api/products             # Create product (Farmer only)
PUT    /api/products/:id         # Update product (Farmer only, own products)
GET    /api/products/my-products # Get farmer's own products
```

**Order Routes (`/api/orders`)**

```
POST   /api/orders               # Place order (Trader only)
GET    /api/orders/placed        # Get trader's placed orders
GET    /api/orders/received      # Get farmer's received orders
```

**Admin Routes (`/api/admin`)**

```
GET    /api/admin/products/pending    # Get pending products
PUT    /api/admin/products/:id/approve # Approve product
GET    /api/admin/users                # Get all users
PUT    /api/admin/users/:id/toggle     # Enable/disable user
GET    /api/admin/analytics            # Get platform analytics
```

## Data Models

### User Model

```typescript
interface IUser {
  _id: ObjectId;
  name: string;
  email: string; // Unique, indexed
  password: string; // Hashed with bcrypt
  role: "FARMER" | "TRADER" | "ADMIN";
  phone: string;
  address: {
    state: string;
    district: string;
    pin: string;
  };
  isVerified: boolean; // For future email verification
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema Features:
// - Pre-save hook to hash password
// - Method to compare passwords
// - Virtual to exclude password from JSON
// - Index on email for fast lookups
```

### Product Model

```typescript
interface IProduct {
  _id: ObjectId;
  farmerId: ObjectId; // Reference to User
  name: string;
  description: string;
  category: string; // e.g., "Vegetables", "Fruits", "Grains"
  images: string[]; // Array of file paths
  price: number;
  priceUnit: "per kg" | "per quintal" | "per nos";
  quantity: number; // Available quantity
  status: "PENDING" | "APPROVED";
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema Features:
// - Populate farmerId to get farmer details
// - Index on status for fast filtering
// - Index on farmerId for farmer's product queries
// - Validation for positive price and quantity
```

### Order Model

```typescript
interface IOrder {
  _id: ObjectId;
  productId: ObjectId; // Reference to Product
  farmerId: ObjectId; // Reference to User (denormalized for queries)
  traderId: ObjectId; // Reference to User
  quantity: number;
  totalAmount: number; // Calculated: quantity * product.price
  status: "PENDING" | "CONFIRMED" | "COMPLETED";
  orderDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema Features:
// - Populate productId, farmerId, traderId
// - Index on traderId for trader's orders
// - Index on farmerId for farmer's orders
// - Validation to ensure quantity > 0
```

### Database Relationships

```
User (Farmer) ──1:N──> Product
User (Trader) ──1:N──> Order
Product ──1:N──> Order
User (Farmer) ──1:N──> Order (as seller)
```

## Error Handling

### Frontend Error Handling

**Strategy:**

- Use try-catch blocks in async API calls
- Display user-friendly error messages using toast notifications or inline alerts
- Handle network errors gracefully with retry options
- Validate forms before submission to reduce server errors

**Implementation:**

```typescript
// API service with interceptor
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth and redirect to login
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Component error handling
try {
  await productService.createProduct(formData);
  toast.success("Product created successfully");
} catch (error) {
  toast.error(error.response?.data?.message || "Failed to create product");
}
```

### Backend Error Handling

**Strategy:**

- Centralized error handler middleware
- Custom error classes for different error types
- Consistent error response format
- Validation errors with detailed field information
- Logging for debugging

**Error Response Format:**

```typescript
interface ErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
  stack?: string; // Only in development
}
```

**Custom Error Classes:**

```typescript
class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
  }
}

class ValidationError extends AppError {
  constructor(public errors: Array<{ field: string; message: string }>) {
    super(400, "Validation failed");
  }
}

class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(401, message);
  }
}

class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(403, message);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`);
  }
}
```

**Global Error Handler:**

```typescript
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err instanceof ValidationError && { errors: err.errors }),
      ...(config.nodeEnv === "development" && { stack: err.stack }),
    });
  }

  // Unexpected errors
  console.error("Unexpected error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    ...(config.nodeEnv === "development" && { stack: err.stack }),
  });
};
```

## Authentication & Authorization

### JWT Authentication Flow

```
1. User Registration/Login
   ↓
2. Server validates credentials
   ↓
3. Server generates JWT with payload: { userId, role }
   ↓
4. Client stores JWT in localStorage
   ↓
5. Client includes JWT in Authorization header for protected requests
   ↓
6. Server verifies JWT and attaches user to request
   ↓
7. Role guard checks if user has required role
```

### JWT Payload Structure

```typescript
interface JWTPayload {
  userId: string;
  role: "FARMER" | "TRADER" | "ADMIN";
  iat: number; // Issued at
  exp: number; // Expiration (7 days)
}
```

### Middleware Implementation

**Auth Middleware:**

```typescript
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      throw new UnauthorizedError("No token provided");
    }

    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    req.user = user;
    next();
  } catch (error) {
    next(new UnauthorizedError("Invalid token"));
  }
};
```

**Role Guard Middleware:**

```typescript
export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError("Insufficient permissions"));
    }

    next();
  };
};

// Usage:
router.post("/products", authenticate, requireRole("FARMER"), createProduct);
```

### Frontend Route Protection

```typescript
// ProtectedRoute component
const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner />;

  if (!user) return <Navigate to="/login" />;

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role.toLowerCase()}/dashboard`} />;
  }

  return <>{children}</>;
};

// Route configuration
<Route
  path="/farmer/*"
  element={
    <ProtectedRoute allowedRoles={["FARMER"]}>
      <FarmerLayout />
    </ProtectedRoute>
  }
/>;
```

## File Upload Strategy

### Multer Configuration

```typescript
// middlewares/upload.ts
import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/products/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const fileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error("Only image files are allowed"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});
```

### Static File Serving

```typescript
// app.ts
app.use("/uploads", express.static("uploads"));
```

### Frontend File Upload

```typescript
// Component with file upload
const handleSubmit = async (data: ProductFormData) => {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("description", data.description);
  formData.append("price", data.price.toString());

  // Append multiple files
  data.images.forEach((file) => {
    formData.append("images", file);
  });

  await productService.createProduct(formData);
};
```

## Testing Strategy

### Frontend Testing

**Unit Tests:**

- Test utility functions (cn helper, formatters)
- Test custom hooks (useAuth, useApi)
- Test form validation logic

**Component Tests:**

- Test UI components in isolation
- Test user interactions (button clicks, form submissions)
- Test conditional rendering based on props

**Integration Tests:**

- Test API service functions with mocked responses
- Test protected route behavior
- Test auth context state management

**Tools:** Vitest, React Testing Library

### Backend Testing

**Unit Tests:**

- Test utility functions (JWT generation, password hashing)
- Test middleware functions in isolation
- Test model methods and validations

**Integration Tests:**

- Test API endpoints with test database
- Test authentication flow
- Test role-based access control
- Test file upload functionality

**E2E Tests (Optional):**

- Test complete user flows (register → login → create product → approve → order)

**Tools:** Jest or Vitest, Supertest, MongoDB Memory Server

### Testing Approach for MVP

Given the MVP focus, prioritize:

1. Critical path testing (auth, product creation, order placement)
2. Role-based access control testing
3. API endpoint integration tests
4. Manual testing for UI/UX flows

Comprehensive unit tests can be added incrementally post-MVP.

## UI/UX Design Patterns

### Design System

**Color Scheme:**

- Primary: Green (agriculture theme)
- Secondary: Neutral grays
- Success: Green
- Error: Red
- Warning: Yellow

**Typography:**

- Headings: Bold, clear hierarchy
- Body: Readable font size (16px base)
- Forms: Clear labels and helper text

### Component Patterns

**Cards:**

- Product cards with image, title, price, location
- Dashboard stat cards with icons and numbers
- Order cards with status badges

**Forms:**

- Multi-step forms for product creation
- Inline validation with error messages
- File upload with preview

**Tables:**

- Sortable columns for admin views
- Pagination for large datasets
- Action buttons per row

**Navigation:**

- Top navbar with role-based links
- Sidebar for dashboard sections
- Breadcrumbs for nested pages

### Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Collapsible sidebar on mobile
- Stack cards vertically on small screens
- Touch-friendly button sizes (min 44px)

### Accessibility

- Semantic HTML elements
- ARIA labels for interactive elements
- Keyboard navigation support
- Focus indicators
- Color contrast compliance (WCAG AA)
- Screen reader friendly

## Performance Considerations

### Frontend Optimization

- Code splitting by route
- Lazy loading for images
- Debounce search inputs
- Pagination for product lists
- Optimistic UI updates for better UX

### Backend Optimization

- Database indexing on frequently queried fields
- Pagination for list endpoints
- Caching for static data (future enhancement)
- Compression middleware for responses
- Rate limiting to prevent abuse (future enhancement)

### Image Optimization

- Resize images on upload (future enhancement)
- Serve optimized formats (WebP with fallback)
- Lazy loading with placeholder

## Security Considerations

### Authentication Security

- Password hashing with bcrypt (salt rounds: 10)
- JWT with expiration (7 days)
- HTTP-only cookies option (future enhancement)
- Refresh token mechanism (future enhancement)

### Input Validation

- Server-side validation for all inputs
- Sanitize user inputs to prevent XSS
- Validate file uploads (type, size)
- Use express-validator for request validation

### API Security

- CORS configuration for allowed origins
- Rate limiting (future enhancement)
- Helmet.js for security headers
- SQL injection prevention (using Mongoose)

### File Upload Security

- Validate file types and sizes
- Generate unique filenames
- Store files outside public directory
- Scan for malware (future enhancement)

## Deployment Architecture (Future)

### Development Environment

- Frontend: Vite dev server (port 5173)
- Backend: tsx watch (port 3000)
- Database: Local MongoDB instance

### Production Environment (Planned)

- Frontend: Static files on Vercel/Netlify
- Backend: Node.js on Railway/Render/AWS
- Database: MongoDB Atlas
- File Storage: AWS S3 or Cloudinary
- Environment variables for configuration

## Future Enhancements

1. **Real-time Features:** Socket.io for order notifications
2. **Payment Integration:** Stripe/Razorpay for transactions
3. **Advanced Search:** Elasticsearch for product search
4. **Analytics Dashboard:** Charts with Recharts/Chart.js
5. **Mobile App:** React Native version
6. **Email Notifications:** SendGrid/Nodemailer
7. **Image Optimization:** Sharp for server-side processing
8. **Caching Layer:** Redis for frequently accessed data
9. **API Documentation:** Swagger/OpenAPI
10. **Monitoring:** Sentry for error tracking, LogRocket for session replay
