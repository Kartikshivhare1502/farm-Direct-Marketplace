# Implementation Plan

- [x] 1. Set up error handling infrastructure

  - Create `lib/errorHandler.ts` with `parseApiError` and `getFieldErrors` utility functions
  - Update `lib/api.ts` axios interceptors to handle all error status codes with toast notifications (403, 404, 500, network errors)
  - _Requirements: 2.1, 2.2, 2.4, 2.6, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [x] 3. Build core layout components

  - [x] 3.1 Create `components/AppShell.tsx` component with responsive layout structure

    - Implement header with title, description, and action slots
    - Add content area with consistent padding and max-width
    - Ensure mobile responsiveness
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 3.2 Create `components/Sidebar.tsx` component with role-based navigation

    - Implement navigation items based on user role (FARMER, TRADER, ADMIN)
    - Add active state highlighting for current route
    - Implement collapsible behavior for mobile devices with hamburger menu
    - Add icons using lucide-react
    - Include "All Orders" link for admin role
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

- [x] 4. Create reusable form components

  - [x] 4.1 Create `components/FormField.tsx` wrapper component

    - Implement label, error message, description, and required indicator
    - Style with shadcn UI design tokens
    - _Requirements: 2.1, 2.3, 6.1, 6.2, 6.3, 6.6_

  - [x] 4.2 Create `components/LoadingButton.tsx` component

    - Extend shadcn Button with loading state
    - Add spinner icon and loading text support
    - Disable button during loading
    - _Requirements: 6.4, 8.3, 8.4_

  - [x] 4.3 Create `components/ErrorAlert.tsx` component
    - Implement alert variants (error, warning, info)
    - Use shadcn Alert component as base
    - _Requirements: 2.2, 5.7_

- [x] 5. Create validation schemas

  - Create `lib/validationSchemas.ts` with Zod schemas for all forms (login, register, product, order)
  - Export TypeScript types inferred from schemas
  - _Requirements: 2.1, 2.3, 6.1_

- [x] 6. Refactor authentication forms

  - [x] 6.1 Update `pages/auth/LoginPage.tsx` with React Hook Form and Zod validation

    - Integrate react-hook-form with zodResolver
    - Add field-level error display using FormField component
    - Use LoadingButton for submit button
    - Handle API errors with parseApiError utility
    - Display errors using toast and inline field errors
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.1, 5.2, 5.3, 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 6.2 Update `pages/auth/RegisterPage.tsx` with React Hook Form and Zod validation
    - Integrate react-hook-form with zodResolver
    - Add field-level error display
    - Use LoadingButton for submit button
    - Handle API errors with parseApiError utility
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.1, 5.2, 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 7. Refactor farmer forms

  - [x] 7.1 Update `pages/farmer/AddProduct.tsx` with React Hook Form and Zod validation

    - Integrate react-hook-form with zodResolver and product schema
    - Add field-level error display for all fields
    - Use LoadingButton for submit button
    - Handle API errors including file upload errors
    - Improve image preview UI with better styling
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.1, 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 7.2 Update `pages/farmer/EditProduct.tsx` with React Hook Form and Zod validation
    - Integrate react-hook-form with zodResolver
    - Pre-populate form with existing product data
    - Add field-level error display
    - Use LoadingButton for submit button
    - Handle API errors
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 5.1, 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 8. Update farmer dashboard pages with new layout

  - [x] 8.1 Update `pages/farmer/FarmerDashboard.tsx` to use AppShell and Sidebar

    - Replace Layout with AppShell
    - Improve card layouts with better spacing and shadows
    - Add loading skeletons for metrics
    - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.5, 8.1, 8.2, 8.5_

  - [ ] 8.2 Update `pages/farmer/MyProducts.tsx` to use AppShell

    - Replace Layout with AppShell
    - Improve product card styling
    - Add loading skeletons
    - Enhance error handling for product actions
    - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.5_

  - [ ] 8.3 Update `pages/farmer/FarmerOrders.tsx` to use AppShell
    - Replace Layout with AppShell
    - Improve table styling with shadcn Table component
    - Add loading skeletons
    - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.5_

- [ ] 9. Update trader pages with new layout

  - [ ] 9.1 Update `pages/trader/TraderDashboard.tsx` to use AppShell and Sidebar

    - Replace Layout with AppShell
    - Improve card layouts
    - Add loading skeletons
    - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.6, 8.1, 8.2, 8.5_

  - [ ] 9.2 Update `pages/trader/TraderOrders.tsx` to use AppShell

    - Replace Layout with AppShell
    - Improve table styling
    - Add loading skeletons
    - Enhance error handling for order actions
    - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.5_

  - [ ] 9.3 Update `pages/ProductsPage.tsx` with better styling

    - Improve product grid layout
    - Add loading skeletons
    - Enhance filter UI
    - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.5_

  - [ ] 9.4 Update `pages/ProductDetailPage.tsx` with better styling
    - Improve layout and image gallery
    - Add order form with React Hook Form and Zod validation
    - Use LoadingButton for order submission
    - Handle API errors
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 6.1, 6.2, 6.3, 6.4_

- [ ] 10. Create admin order management components

  - [ ] 10.1 Create `components/admin/AllOrdersTable.tsx` component

    - Implement comprehensive orders table with all order data
    - Add columns for order ID, trader name, farmer name, product, quantity, total, status, date
    - Implement sortable columns
    - Add status badge styling
    - Include row click handler to view order details
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ] 10.2 Create `components/admin/OrderFilters.tsx` component

    - Implement filter controls for status, date range, and search
    - Use shadcn Select and Input components
    - Add debounced search input
    - _Requirements: 4.3_

  - [ ] 10.3 Create `components/admin/OrderDetailDialog.tsx` component

    - Implement modal dialog using shadcn Dialog component
    - Display complete order information including line items
    - Show trader and farmer details
    - Add close button
    - _Requirements: 4.4_

  - [ ] 10.4 Create `hooks/useAllOrders.ts` hook
    - Implement React Query hook to fetch all orders for admin
    - Add filtering and pagination support
    - Handle loading and error states
    - _Requirements: 4.1, 4.2_

- [ ] 11. Update admin pages with enhanced functionality

  - [ ] 11.1 Update `pages/admin/AdminDashboard.tsx` with improved layout

    - Replace Layout with AppShell and Sidebar
    - Improve metrics cards with better styling and icons
    - Add loading skeletons for metrics
    - Simplify navigation cards
    - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.4, 4.5, 4.6, 8.1, 8.2, 8.5_

  - [ ] 11.2 Create new `pages/admin/AllOrders.tsx` page

    - Use AppShell layout
    - Integrate AllOrdersTable component
    - Integrate OrderFilters component
    - Integrate OrderDetailDialog component
    - Handle loading and error states
    - Add page title and description
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.7_

  - [ ] 11.3 Update `pages/admin/PendingApprovals.tsx` with improved styling

    - Replace Layout with AppShell
    - Improve table styling
    - Add loading skeletons
    - Enhance error handling for approval actions
    - Use LoadingButton for action buttons
    - _Requirements: 1.1, 1.2, 1.3, 4.6, 8.1, 8.2_

  - [ ] 11.4 Update `pages/admin/UserManagement.tsx` with improved styling

    - Replace Layout with AppShell
    - Improve table styling
    - Add loading skeletons
    - Enhance error handling for user actions
    - _Requirements: 1.1, 1.2, 1.3, 4.6, 8.1, 8.2_

  - [ ] 11.5 Update `pages/admin/Analytics.tsx` with improved styling
    - Replace Layout with AppShell
    - Improve chart and metrics layouts
    - Add loading skeletons
    - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2_

- [ ] 12. Update routing for admin orders page

  - Update `App.tsx` to add route for `/admin/orders` pointing to AllOrders page
  - Update Sidebar navigation to include "All Orders" link for admin role
  - _Requirements: 3.4, 4.1_

- [ ] 13. Create loading skeleton components

  - [ ] 13.1 Create `components/skeletons/TableSkeleton.tsx` component

    - Implement skeleton for table rows with configurable row count
    - Use shadcn Skeleton component
    - _Requirements: 8.1, 8.2_

  - [ ] 13.2 Create `components/skeletons/CardSkeleton.tsx` component

    - Implement skeleton for card layouts with configurable count
    - Use shadcn Skeleton component
    - _Requirements: 8.1, 8.2_

  - [x] 13.3 Create `components/skeletons/MetricsSkeleton.tsx` component
    - Implement skeleton for dashboard metrics cards
    - Use shadcn Skeleton component
    - _Requirements: 8.1, 8.2_

- [ ]\* 14. Update public pages styling

  - [ ]\* 14.1 Update `pages/HomePage.tsx` with modern hero section

    - Improve hero section with better typography and spacing
    - Add feature cards with icons
    - Improve CTA buttons
    - _Requirements: 1.1, 1.2, 1.3, 1.5_

  - [ ]\* 14.2 Update `components/Navbar.tsx` with cleaner design
    - Simplify navigation items
    - Improve mobile menu styling
    - Add smooth transitions
    - _Requirements: 1.1, 1.2, 1.5, 3.7_

- [x] 2. Add missing shadcn UI components

  - Install and configure shadcn Dialog component
  - Install and configure shadcn Skeleton component
  - Install and configure shadcn Alert component
  - _Requirements: 1.2, 6.7, 8.1, 8.2_

- [x] 16. Responsive design improvements

  - [x] 16.1 Test and fix mobile responsiveness for all forms

    - Ensure form fields stack properly on mobile
    - Test touch interactions
    - Verify button sizes are touch-friendly
    - _Requirements: 1.4, 6.7_

  - [x] 16.2 Test and fix mobile responsiveness for all tables

    - Implement horizontal scroll for tables on mobile
    - Consider card view for mobile if needed
    - _Requirements: 1.4_

  - [x] 16.3 Test and fix sidebar behavior on mobile
    - Ensure sidebar collapses properly
    - Test hamburger menu functionality
    - Verify overlay behavior
    - _Requirements: 1.4, 3.7_

- [x] 17. Add animations and transitions

  - Add transition classes to interactive elements (buttons, cards, links)
  - Implement smooth page transitions
  - Add hover effects to cards and buttons
  - Ensure animations respect prefers-reduced-motion
  - _Requirements: 1.5_

- [x] 18. Final polish and testing

  - [-] 18.1 Accessibility audit

    - Test keyboard navigation across all pages
    - Verify ARIA labels on interactive elements
    - Check color contrast ratios
    - Test with screen reader
    - _Requirements: 6.7_

  - [x] 18.2 Cross-browser testing

    - Test in Chrome, Firefox, Safari, Edge
    - Test on mobile browsers (iOS Safari, Chrome Mobile)
    - Fix any browser-specific issues
    - _Requirements: 1.1, 1.4_

  - [x] 18.3 Error handling verification
    - Test all error scenarios (network errors, validation errors, API errors)
    - Verify error messages are user-friendly
    - Ensure errors don't break the UI
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_
