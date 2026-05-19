# Implementation Plan

- [x] 1. Update Order model to support REJECTED status

  - Modify the OrderStatus type to include 'REJECTED'
  - Update the Order schema enum to include 'REJECTED' as a valid status value
  - Ensure the status field defaults to 'PENDING'
  - _Requirements: 8.1, 8.2, 8.4, 8.5_

- [x] 2. Implement backend order acceptance functionality

  - [x] 2.1 Create acceptOrder controller function

    - Write the acceptOrder function in orderController.ts
    - Implement order lookup with product population for ownership verification
    - Add validation to ensure order exists (throw NotFoundError if not found)
    - Add validation to verify farmer owns the product (throw UnauthorizedError if not)
    - Add validation to ensure order status is PENDING (throw ValidationError if not)
    - Update order status to CONFIRMED and save
    - Populate order with product, farmer, and trader details for response
    - Return success response with updated order
    - _Requirements: 3.1, 3.2, 5.1, 5.4, 5.5, 6.1_

  - [x] 2.2 Add accept order route
    - Add PATCH route at /:id/accept in orderRoutes.ts
    - Apply authenticate middleware
    - Apply requireRole('FARMER') middleware
    - Connect to acceptOrder controller function
    - Add Swagger documentation for the endpoint
    - _Requirements: 5.1, 5.3_

- [x] 3. Implement backend order rejection functionality

  - [x] 3.1 Create rejectOrder controller function

    - Write the rejectOrder function in orderController.ts
    - Implement order lookup with product population for ownership verification
    - Add validation to ensure order exists (throw NotFoundError if not found)
    - Add validation to verify farmer owns the product (throw UnauthorizedError if not)
    - Add validation to ensure order status is PENDING (throw ValidationError if not)
    - Update order status to REJECTED and save
    - Populate order with product, farmer, and trader details for response
    - Return success response with updated order
    - _Requirements: 4.1, 4.2, 5.2, 5.4, 5.5, 6.1, 6.3_

  - [x] 3.2 Add reject order route
    - Add PATCH route at /:id/reject in orderRoutes.ts
    - Apply authenticate middleware
    - Apply requireRole('FARMER') middleware
    - Connect to rejectOrder controller function
    - Add Swagger documentation for the endpoint
    - _Requirements: 5.2, 5.3_

- [x] 4. Update frontend type definitions

  - Modify the Order interface in types/index.ts to include 'REJECTED' in the status union type
  - Ensure the status type is 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'COMPLETED'
  - _Requirements: 8.1, 8.5_

- [x] 5. Implement frontend order mutation hooks

  - [x] 5.1 Create useAcceptOrder hook

    - Write useAcceptOrder mutation hook in useOrders.ts
    - Implement mutationFn to call PATCH /orders/:id/accept
    - Implement onMutate for optimistic update (update order status to CONFIRMED immediately)
    - Implement onError to rollback optimistic update
    - Implement onSettled to invalidate receivedOrders query
    - Return mutation object with mutate function and loading states
    - _Requirements: 3.3, 3.4, 3.5, 9.1, 9.2, 9.4, 9.5_

  - [x] 5.2 Create useRejectOrder hook
    - Write useRejectOrder mutation hook in useOrders.ts
    - Implement mutationFn to call PATCH /orders/:id/reject
    - Implement onMutate for optimistic update (update order status to REJECTED immediately)
    - Implement onError to rollback optimistic update
    - Implement onSettled to invalidate receivedOrders query
    - Return mutation object with mutate function and loading states
    - _Requirements: 4.3, 4.4, 4.5, 9.1, 9.2, 9.4, 9.5_

- [x] 6. Enhance FarmerOrders component with action buttons

  - [x] 6.1 Add action button logic

    - Import useAcceptOrder and useRejectOrder hooks
    - Import toast from sonner for notifications
    - Create handler functions for accept and reject actions
    - Implement success toast notifications on successful mutations
    - Implement error toast notifications on failed mutations
    - Track loading states from both mutations
    - _Requirements: 2.2, 3.3, 3.4, 4.3, 4.4, 9.3_

  - [x] 6.2 Create OrderActions component

    - Create OrderActions component that accepts order, handlers, and loading states as props
    - Return null if order status is not PENDING
    - Render Accept button (primary variant, small size)
    - Render Reject button (outline variant, small size)
    - Disable both buttons when either mutation is loading
    - Show loading text ("Accepting..." or "Rejecting...") during mutations
    - Apply flex layout with gap between buttons
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 9.5, 10.2, 10.4_

  - [x] 6.3 Add action buttons to desktop table view

    - Add new TableHead for "Actions" column
    - Add new TableCell in each TableRow
    - Render OrderActions component in the Actions cell
    - Pass order, handlers, and loading states as props
    - _Requirements: 2.1, 10.1_

  - [x] 6.4 Add action buttons to mobile card view

    - Add OrderActions component at the bottom of each Card
    - Apply vertical stacking for mobile layout
    - Ensure buttons are full-width or appropriately sized for touch
    - _Requirements: 2.1, 2.5, 10.3, 10.5_

  - [x] 6.5 Update status badge styling
    - Create getStatusVariant helper function
    - Map PENDING to 'secondary' (gray)
    - Map CONFIRMED to 'default' (blue)
    - Map REJECTED to 'destructive' (red)
    - Map COMPLETED to 'outline' (green border)
    - Apply variant to all Badge components displaying order status
    - _Requirements: 7.4_

- [x] 7. Verify trader order status visibility
  - Open TraderOrders page and confirm it displays order status correctly
  - Verify CONFIRMED status displays with correct badge color
  - Verify REJECTED status displays with correct badge color
  - Ensure status updates are reflected when trader refreshes the page
  - _Requirements: 7.1, 7.2, 7.3, 7.5_
