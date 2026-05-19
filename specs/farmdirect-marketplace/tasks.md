# Implementation Plan

- [x] 1. Backend: Database setup and configuration

  - Install MongoDB dependencies (mongoose) and configure database connection in `src/config/database.ts`
  - Update `src/config/config.ts` to include MongoDB URI and JWT secret from environment variables
  - Create database connection initialization in `src/server.ts` before starting the server
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Backend: User model and authentication utilities

  - [x] 2.1 Create User model with Mongoose schema
    - Define User schema in `src/models/User.ts` with fields: name, email, password, role, phone, address, isVerified
    - Add pre-save hook to hash password with bcrypt
    - Add method to compare passwords
    - Create indexes on email field
    - _Requirements: 1.1, 1.2_
  - [x] 2.2 Create JWT and password utilities
    - Implement JWT generation and verification functions in `src/utils/jwt.ts`
    - Implement password hashing and comparison in `src/utils/password.ts`
    - _Requirements: 1.3, 1.4_
  - [x] 2.3 Create authentication middleware
    - Implement JWT verification middleware in `src/middlewares/auth.ts` that attaches user to request
    - Implement role guard middleware in `src/middlewares/roleGuard.ts` for role-based access control
    - _Requirements: 1.4, 1.5_

- [x] 3. Backend: Authentication endpoints

  - [x] 3.1 Create auth controller with register, login, and getMe functions
    - Implement registration logic with validation and password hashing in `src/controllers/authController.ts`
    - Implement login logic with credential verification and JWT generation
    - Implement getMe to return current user profile
    - _Requirements: 1.1, 1.2, 1.3, 1.6_
  - [x] 3.2 Create auth routes
    - Define POST /api/auth/register, POST /api/auth/login, GET /api/auth/me routes in `src/routes/authRoutes.ts`
    - Apply authentication middleware to protected routes
    - _Requirements: 1.1, 1.2, 1.3, 1.6_
  - [x] 3.3 Integrate auth routes into main app
    - Mount auth routes in `src/app.ts`
    - _Requirements: 1.1, 1.2, 1.3_

- [x] 4. Backend: Product model and file upload

  - [x] 4.1 Create Product model
    - Define Product schema in `src/models/Product.ts` with fields: farmerId, name, description, category, images, price, priceUnit, quantity, status
    - Add validation for positive price and quantity
    - Create indexes on status and farmerId
    - _Requirements: 2.1, 2.2, 2.6_
  - [x] 4.2 Configure Multer for file uploads
    - Create upload middleware in `src/middlewares/upload.ts` with disk storage, file filter for images, and size limits
    - Configure static file serving for uploads directory in `src/app.ts`
    - _Requirements: 2.3_

- [x] 5. Backend: Product endpoints

  - [x] 5.1 Create product controller
    - Implement createProduct (Farmer only) with file upload handling in `src/controllers/productController.ts`
    - Implement getProducts (public, approved only) with pagination
    - Implement getProductById with population of farmer details
    - Implement getMyProducts (Farmer's own products)
    - Implement updateProduct (Farmer only, own products)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 4.1, 4.2_
  - [x] 5.2 Create product routes
    - Define routes in `src/routes/productRoutes.ts`: GET /api/products, POST /api/products, GET /api/products/:id, GET /api/products/my-products, PUT /api/products/:id
    - Apply authentication and role guard middlewares appropriately
    - _Requirements: 2.1, 2.2, 2.4, 2.5, 4.1, 4.2_
  - [x] 5.3 Integrate product routes into main app
    - Mount product routes in `src/app.ts`
    - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [x] 6. Backend: Order model and endpoints

  - [x] 6.1 Create Order model
    - Define Order schema in `src/models/Order.ts` with fields: productId, farmerId, traderId, quantity, totalAmount, status, orderDate
    - Add validation for positive quantity
    - Create indexes on traderId and farmerId
    - _Requirements: 4.3, 4.4, 4.5, 5.1, 5.2_
  - [x] 6.2 Create order controller
    - Implement createOrder (Trader only) with quantity validation and totalAmount calculation in `src/controllers/orderController.ts`
    - Implement getPlacedOrders (Trader's orders)
    - Implement getReceivedOrders (Farmer's incoming orders)
    - _Requirements: 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4_
  - [x] 6.3 Create order routes
    - Define routes in `src/routes/orderRoutes.ts`: POST /api/orders, GET /api/orders/placed, GET /api/orders/received
    - Apply authentication and role guard middlewares
    - _Requirements: 4.3, 4.5, 5.1, 5.2_
  - [x] 6.4 Integrate order routes into main app
    - Mount order routes in `src/app.ts`
    - _Requirements: 4.3, 4.5_

- [x] 7. Backend: Admin endpoints

  - [x] 7.1 Create admin controller
    - Implement getPendingProducts in `src/controllers/adminController.ts`
    - Implement approveProduct to update product status to APPROVED
    - Implement getAllUsers for user management
    - Implement toggleUserStatus to enable/disable users
    - Implement getAnalytics with MongoDB aggregations for stats
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 6.1, 6.2, 6.3, 6.4, 6.5_
  - [x] 7.2 Create admin routes
    - Define routes in `src/routes/adminRoutes.ts`: GET /api/admin/products/pending, PUT /api/admin/products/:id/approve, GET /api/admin/users, PUT /api/admin/users/:id/toggle, GET /api/admin/analytics
    - Apply authentication and Admin role guard
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 6.1, 6.2, 6.3, 6.4_
  - [x] 7.3 Integrate admin routes into main app
    - Mount admin routes in `src/app.ts`
    - _Requirements: 3.1, 3.2, 6.1, 6.2_

- [x] 8. Backend: Error handling and validation

  - [x] 8.1 Create custom error classes
    - Define AppError, ValidationError, UnauthorizedError, ForbiddenError, NotFoundError in `src/utils/errors.ts`
    - _Requirements: All requirements (error handling)_
  - [x] 8.2 Update global error handler
    - Enhance `src/middlewares/errorHandler.ts` to handle custom errors and return consistent error responses
    - _Requirements: All requirements (error handling)_
  - [x] 8.3 Add request validation middleware
    - Create validation middleware using express-validator in `src/middlewares/validator.ts`
    - Apply validation to auth, product, and order routes
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 4.3, 4.6_

- [x] 9. Frontend: Setup authentication and API client

  - [x] 9.1 Create API client with Axios
    - Setup Axios instance in `src/lib/api.ts` with base URL and interceptors for auth token
    - Add response interceptor to handle 401 errors and redirect to login
    - _Requirements: 1.3, 1.4, 1.5_
  - [x] 9.2 Create auth hooks with React Query
    - Implement useAuth, useLogin, useRegister, useCurrentUser, useLogout hooks in `src/hooks/useAuth.ts`
    - Add token storage in localStorage
    - Implement loading state for initial auth check
    - _Requirements: 1.2, 1.3, 1.6_
  - [x] 9.3 Create auth service
    - Implement register, login, getMe, and logout API calls in `src/services/authService.ts`
    - _Requirements: 1.1, 1.2, 1.3, 1.6_

- [x] 10. Frontend: Authentication pages

  - [x] 10.1 Create Login page
    - Build login form in `src/pages/auth/LoginPage.tsx` using Shadcn Input and Button components
    - Implement form validation and submission
    - Handle errors and display messages
    - Redirect to role-based dashboard on success
    - _Requirements: 1.2, 1.3, 7.4, 8.1, 8.2, 8.3, 8.4_
  - [x] 10.2 Create Register page
    - Build registration form in `src/pages/auth/RegisterPage.tsx` with all required fields
    - Add role selection (Farmer/Trader)
    - Implement form validation and submission
    - Redirect to dashboard on success
    - _Requirements: 1.1, 7.4, 8.1, 8.2, 8.3, 8.4_

- [x] 11. Frontend: Protected routes and layout

  - [x] 11.1 Create ProtectedRoute component
    - Implement route guard in `src/components/ProtectedRoute.tsx` that checks authentication and role
    - Handle loading state and redirects
    - _Requirements: 1.4, 1.5, 7.1, 7.2, 7.3, 7.4, 7.5_
  - [x] 11.2 Create Navbar component
    - Build role-aware navigation in `src/components/Navbar.tsx` using Shadcn components
    - Display different links based on user role
    - Add logout functionality
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4_
  - [x] 11.3 Create Layout component
    - Build main layout wrapper in `src/components/Layout.tsx` with Navbar
    - _Requirements: 7.1, 7.2, 7.3, 8.1, 8.2, 8.3, 8.4_
  - [x] 11.4 Update routing in App.tsx
    - Configure React Router with protected routes for Farmer, Trader, and Admin
    - Apply ProtectedRoute wrapper to role-specific routes
    - _Requirements: 1.4, 1.5, 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 12. Frontend: Farmer product management

  - [x] 12.1 Create product hooks with React Query
    - Implement useProducts, useProduct, useMyProducts, useCreateProduct, useUpdateProduct in `src/hooks/useProducts.ts`
    - Handle FormData for file uploads
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  - [x] 12.2 Create AddProduct page
    - Build product creation form in `src/pages/farmer/AddProduct.tsx` with all fields
    - Implement multi-image upload using Shadcn Input (file type)
    - Add form validation and submission
    - Display success/error messages
    - _Requirements: 2.1, 2.2, 2.3, 7.1, 8.1, 8.2, 8.3, 8.4_
  - [x] 12.3 Create MyProducts page
    - Display farmer's products in `src/pages/farmer/MyProducts.tsx` using Shadcn Card
    - Show product status with Badge component
    - _Requirements: 2.4, 2.5, 2.6, 7.1, 8.1, 8.2, 8.3, 8.4_
  - [x] 12.4 Create FarmerDashboard page
    - Build dashboard in `src/pages/farmer/FarmerDashboard.tsx` with overview stats
    - Display product and order counts
    - _Requirements: 7.1, 8.1, 8.2, 8.3, 8.4_

- [x] 13. Frontend: Trader product browsing and ordering

  - [x] 13.1 Create ProductsPage for browsing
    - Display approved products grid in `src/pages/ProductsPage.tsx` using Shadcn Card
    - Show product details with pricing and availability
    - _Requirements: 4.1, 4.2, 7.2, 8.1, 8.2, 8.3, 8.4_
  - [x] 13.2 Create ProductDetailPage
    - Display full product details in `src/pages/ProductDetailPage.tsx`
    - Show description, pricing, farmer info
    - Add "Place Order" button with quantity input
    - _Requirements: 4.2, 4.3, 4.4, 4.6, 7.2, 8.1, 8.2, 8.3, 8.4_
  - [x] 13.3 Create order hooks
    - Implement usePlaceOrder, usePlacedOrders, useReceivedOrders in `src/hooks/useOrders.ts`
    - _Requirements: 4.3, 4.5, 5.1, 5.2_
  - [x] 13.4 Create TraderOrders page
    - Display trader's placed orders in `src/pages/trader/TraderOrders.tsx` using Shadcn Table
    - Show order details, status, and product info
    - _Requirements: 4.5, 7.2, 8.1, 8.2, 8.3, 8.4_
  - [x] 13.5 Create TraderDashboard page
    - Build dashboard in `src/pages/trader/TraderDashboard.tsx` with order summary
    - _Requirements: 7.2, 8.1, 8.2, 8.3, 8.4_

- [x] 14. Frontend: Farmer order management

  - [x] 14.1 Create FarmerOrders page
    - Display incoming orders in `src/pages/farmer/FarmerOrders.tsx` using Shadcn Table
    - Show trader info, product, quantity, amount, and status
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 7.1, 8.1, 8.2, 8.3, 8.4_

- [x] 15. Frontend: Admin product approval

  - [x] 15.1 Create admin hooks
    - Implement usePendingProducts, useApproveProduct, useAllUsers, useToggleUserStatus, useAnalytics in `src/hooks/useAdmin.ts`
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 6.1, 6.2, 6.3, 6.4, 6.5_
  - [x] 15.2 Create PendingApprovals page
    - Display pending products in `src/pages/admin/PendingApprovals.tsx` using Shadcn Cards
    - Show product details and farmer info
    - Add "Approve" button for each product
    - Handle approval action and update UI
    - _Requirements: 3.1, 3.2, 3.3, 7.3, 8.1, 8.2, 8.3, 8.4_

- [x] 16. Frontend: Admin user management and analytics

  - [x] 16.1 Create UserManagement page
    - Display all users in `src/pages/admin/UserManagement.tsx` using Shadcn Table
    - Show user details, role, and verification status
    - Add toggle button to enable/disable users
    - _Requirements: 6.2, 6.5, 7.3, 8.1, 8.2, 8.3, 8.4_
  - [x] 16.2 Create AdminDashboard page
    - Build dashboard in `src/pages/admin/AdminDashboard.tsx` with key metrics
    - Display stats cards for total users, products, orders
    - _Requirements: 6.1, 6.3, 7.3, 8.1, 8.2, 8.3, 8.4_
  - [x] 16.3 Create Analytics page
    - Display analytics in `src/pages/admin/Analytics.tsx`
    - Show aggregated data like total revenue, top products, regional distribution
    - Use Shadcn Card components for stat display
    - _Requirements: 6.3, 6.4, 7.3, 8.1, 8.2, 8.3, 8.4_

- [x] 17. Frontend: Core infrastructure

  - [x] 17.1 Create HomePage
    - Build landing page in `src/pages/HomePage.tsx` with hero section and features
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [x] 17.2 Add TypeScript types
    - Define shared types in `src/types/index.ts` for User, Product, Order, API responses
    - Ensure type safety across frontend
    - _Requirements: All requirements_
  - [x] 17.3 Setup React Query
    - Configure QueryClient in `src/main.tsx` with default options
    - _Requirements: 1.3, 1.4, 1.6_

- [x] 18. Frontend: Polish and enhancements
  - [x] 18.1 Add toast notifications
    - Install and configure Shadcn Toast component
    - Replace alert() calls with toast notifications for better UX
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [x] 18.2 Add image preview and display
    - Enhance AddProduct page with image preview before upload
    - Display product images in MyProducts, ProductsPage, and ProductDetailPage
    - _Requirements: 2.3, 4.1, 4.2, 8.1, 8.2, 8.3, 8.4_
  - [x] 18.3 Add edit product functionality
    - Add edit button in MyProducts page
    - Create edit form or reuse AddProduct with edit mode
    - Implement product update with image handling
    - _Requirements: 2.5, 7.1, 8.1, 8.2, 8.3, 8.4_
  - [x] 18.4 Add pagination for product listings
    - Implement pagination controls in ProductsPage
    - Add pagination to admin views (pending products, users)
    - _Requirements: 4.1, 8.1, 8.2, 8.3, 8.4_
  - [x] 18.5 Responsive design refinement
    - Test and adjust layouts for mobile, tablet, and desktop
    - Ensure all tables are responsive (consider mobile-friendly cards)
    - Improve navigation for mobile devices
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [x] 18.6 Accessibility improvements
    - Verify keyboard navigation works across all pages
    - Add proper ARIA labels where missing
    - Ensure color contrast meets WCAG standards
    - Add focus indicators for interactive elements
    - _Requirements: 8.5_
  - [x] 18.7 Error boundary implementation
    - Create error boundary component for graceful error handling
    - Wrap main app with error boundary
    - Add fallback UI for error states
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [x] 18.8 Loading states enhancement
    - Replace simple "Loading..." text with proper loading spinners
    - Add skeleton loaders for better perceived performance
    - Implement optimistic updates where appropriate
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [x] 18.9 Environment configuration
    - Ensure `.env.example` files exist for both frontend and backend
    - Document all required environment variables
    - Add validation for required environment variables on startup
    - _Requirements: All requirements_
