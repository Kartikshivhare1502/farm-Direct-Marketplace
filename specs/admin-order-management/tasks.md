# Implementation Plan

- [x] 1. Backend API Implementation

  - Create `getAllOrders` controller function in `adminController.ts` that retrieves all orders with populated trader, farmer, and product details, sorted by orderDate descending
  - Add query parameter support for filtering by status and search term
  - Implement pagination with default limit of 20 orders per page
  - Add the new route `GET /api/admin/orders` to `adminRoutes.ts` with authentication and admin role guard middleware
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 2. Frontend Hook Implementation

  - Add `useAllOrders` hook to `useAdmin.ts` that accepts optional filters (status, search, page, limit)
  - Implement query parameter construction for API request
  - Configure React Query with appropriate cache key including filter parameters
  - _Requirements: 4.1, 4.6_

- [x] 3. Admin Orders Page Component

  - [x] 3.1 Create base AdminOrders component

    - Create `AdminOrders.tsx` in `frontend/src/pages/admin/` directory
    - Set up component structure with Layout wrapper
    - Add page title and description
    - Integrate `useAllOrders` hook for data fetching
    - Implement loading state with skeleton loaders
    - Implement empty state when no orders exist
    - _Requirements: 1.1, 1.5_

  - [x] 3.2 Implement filter controls

    - Add status filter dropdown using Shadcn Select component with options: ALL, PENDING, CONFIRMED, COMPLETED
    - Add search input using Shadcn Input component with placeholder text
    - Implement state management for filter values
    - Connect filter state to `useAllOrders` hook
    - Add debouncing to search input (300ms delay)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 3.3 Implement desktop table view

    - Create table using Shadcn Table component with columns: Order ID, Trader, Farmer, Product, Quantity, Amount, Status, Date
    - Add responsive class to hide table on mobile (`hidden md:block`)
    - Populate table rows with order data, handling populated fields (productId, farmerId, traderId)
    - Display status using Badge component with appropriate variant
    - Format dates using `toLocaleDateString()`
    - Format currency with ₹ symbol
    - _Requirements: 1.1, 1.2, 1.3, 6.1_

  - [x] 3.4 Implement mobile card view
    - Create card layout using Shadcn Card component for mobile screens
    - Add responsive class to show only on mobile (`md:hidden`)
    - Display key order information: product name, trader name, farmer name, quantity, amount, status, date
    - Use Badge component for status display in card header
    - Stack information vertically with clear visual hierarchy
    - _Requirements: 1.1, 1.2, 1.3, 6.3, 6.4, 6.5_

- [x] 4. Admin Dashboard Integration

  - Add new "All Orders" card to AdminDashboard component
  - Include ShoppingCart icon from lucide-react
  - Add card title "All Orders" and description "View and monitor all platform orders"
  - Create Link to `/admin/orders` route with Button component
  - Position card in the existing grid layout alongside other admin action cards
  - _Requirements: 5.1, 5.2_

- [x] 5. Routing Configuration

  - Add new route `/admin/orders` in the routing configuration
  - Wrap route with ProtectedRoute component allowing only ADMIN role
  - Import and use AdminOrders component
  - Ensure route is nested under admin routes section
  - _Requirements: 5.3, 5.4_

- [x] 6. Type Definitions and API Integration
  - Verify Order type in `frontend/src/types/index.ts` includes all necessary fields
  - Add PaginationInfo interface if not already present
  - Ensure ApiResponse type supports the orders endpoint response structure
  - _Requirements: 1.1, 1.2_
