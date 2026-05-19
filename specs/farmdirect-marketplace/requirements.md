# Requirements Document

## Introduction

FarmDirect is a role-based marketplace platform that connects farmers directly with traders, eliminating middlemen to ensure better prices for farmers and fresher produce for buyers. The platform supports three distinct user roles: Farmers who list their produce, Traders who browse and purchase products, and Admins who verify listings and manage the platform. The MVP focuses on core functionality including user authentication, product listing with approval workflow, order placement, and basic admin analytics.

## Requirements

### Requirement 1: User Authentication and Role Management

**User Story:** As a user (Farmer/Trader/Admin), I want to register and log in to the platform with role-based access, so that I can access features specific to my role.

#### Acceptance Criteria

1. WHEN a new user visits the registration page THEN the system SHALL display a form with fields for name, email, password, role selection (Farmer/Trader), phone, and address (state, district, pin)
2. WHEN a user submits valid registration data THEN the system SHALL create a new user account with isVerified set to false and return a JWT token
3. WHEN a user submits the login form with valid credentials THEN the system SHALL authenticate the user and return a JWT token with role information
4. WHEN an authenticated user accesses a protected route THEN the system SHALL verify the JWT token and grant access based on user role
5. WHEN a user with insufficient permissions attempts to access a restricted route THEN the system SHALL deny access and redirect to an appropriate page
6. WHEN an authenticated user requests their profile THEN the system SHALL return user details excluding the password

### Requirement 2: Farmer Product Management

**User Story:** As a farmer, I want to list my produce with photos, pricing, and quantity details, so that traders can discover and purchase my products.

#### Acceptance Criteria

1. WHEN a farmer accesses the "Add New Produce" form THEN the system SHALL display fields for name, description, category, images (multiple upload), price, priceUnit (per kg/quintal/nos), and quantity
2. WHEN a farmer submits a new product listing THEN the system SHALL save the product with status "PENDING" and associate it with the farmer's ID
3. WHEN a farmer uploads product images THEN the system SHALL accept multiple image files, validate file types (jpg, png, webp), and store them locally
4. WHEN a farmer views "My Products" THEN the system SHALL display all products created by that farmer with their current status (PENDING/APPROVED)
5. WHEN a farmer edits an existing product THEN the system SHALL allow updates to all fields except farmerId and reset status to "PENDING" if previously approved
6. IF a product is PENDING THEN the farmer SHALL see a visual indicator that it awaits admin approval

### Requirement 3: Admin Product Approval Workflow

**User Story:** As an admin, I want to review and approve pending product listings, so that only verified products are visible to traders.

#### Acceptance Criteria

1. WHEN an admin accesses the "Pending Approvals" page THEN the system SHALL display all products with status "PENDING" including farmer details and product information
2. WHEN an admin approves a product THEN the system SHALL update the product status to "APPROVED" and make it visible to traders
3. WHEN an admin views a pending product THEN the system SHALL display all product details including uploaded images for review
4. IF a product has status "PENDING" THEN it SHALL NOT appear in the public product listings for traders
5. WHEN a product status changes to "APPROVED" THEN the system SHALL make it immediately available in trader product browsing

### Requirement 4: Trader Product Browsing and Ordering

**User Story:** As a trader, I want to browse approved product listings and place orders, so that I can purchase produce directly from farmers.

#### Acceptance Criteria

1. WHEN a trader accesses the "Browse Products" page THEN the system SHALL display all products with status "APPROVED" including images, price, quantity, and farmer location
2. WHEN a trader views a product detail page THEN the system SHALL display complete product information including description, pricing details, available quantity, and farmer contact information
3. WHEN a trader places an order THEN the system SHALL accept productId, quantity, and calculate totalAmount based on product price
4. WHEN an order is created THEN the system SHALL save it with status "PENDING" and associate it with both the trader and farmer IDs
5. WHEN a trader views "My Orders" THEN the system SHALL display all orders placed by that trader with product details and order status
6. IF requested order quantity exceeds available product quantity THEN the system SHALL reject the order and display an error message

### Requirement 5: Order Management for Farmers

**User Story:** As a farmer, I want to view incoming orders for my products, so that I can fulfill trader requests.

#### Acceptance Criteria

1. WHEN a farmer accesses "My Orders" or "Received Orders" THEN the system SHALL display all orders for products owned by that farmer
2. WHEN displaying an order THEN the system SHALL show trader information, product details, quantity, totalAmount, orderDate, and current status
3. WHEN a new order is placed for a farmer's product THEN the system SHALL create an order record with status "PENDING"
4. WHEN a farmer views order details THEN the system SHALL display trader contact information for coordination

### Requirement 6: Admin Dashboard and Analytics

**User Story:** As an admin, I want to view platform analytics and manage users, so that I can monitor platform health and moderate the marketplace.

#### Acceptance Criteria

1. WHEN an admin accesses the dashboard THEN the system SHALL display key metrics including total users by role, total products (pending/approved), and total orders
2. WHEN an admin views the "User Management" page THEN the system SHALL display all registered users with their roles and verification status
3. WHEN an admin views analytics THEN the system SHALL show aggregated data such as total revenue, top products by order count, and active farmers/traders
4. WHEN an admin accesses reports THEN the system SHALL provide data on total sales, regional distribution, and platform activity trends
5. IF the admin needs to moderate users THEN the system SHALL provide functionality to enable/disable user accounts

### Requirement 7: Role-Based UI Navigation

**User Story:** As a user, I want to see navigation and features appropriate to my role, so that I have a streamlined experience without irrelevant options.

#### Acceptance Criteria

1. WHEN a farmer logs in THEN the system SHALL display navigation options for Dashboard, My Products, Add Product, and My Orders
2. WHEN a trader logs in THEN the system SHALL display navigation options for Browse Products, Product Details, and My Orders
3. WHEN an admin logs in THEN the system SHALL display navigation options for Dashboard, Pending Approvals, User Management, and Reports
4. WHEN an unauthenticated user visits the site THEN the system SHALL display only Login and Register options
5. IF a user attempts to manually navigate to a route not permitted for their role THEN the system SHALL redirect them to their role-appropriate dashboard

### Requirement 8: Responsive UI with Shadcn Components

**User Story:** As a user on any device, I want a responsive and accessible interface, so that I can use the platform on desktop, tablet, or mobile.

#### Acceptance Criteria

1. WHEN the application renders any UI component THEN it SHALL use Shadcn UI components with Tailwind CSS styling
2. WHEN a user accesses the platform on different screen sizes THEN the system SHALL display a responsive layout that adapts to viewport dimensions
3. WHEN forms are displayed THEN the system SHALL use Shadcn form components with proper validation feedback
4. WHEN displaying data tables or lists THEN the system SHALL use appropriate Shadcn components (Card, Table, etc.) for consistent styling
5. WHEN interactive elements are rendered THEN they SHALL meet accessibility standards including keyboard navigation and screen reader support
