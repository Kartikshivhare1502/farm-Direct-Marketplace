# Requirements Document

## Introduction

This feature enables farmers to manage incoming orders from traders by accepting or rejecting them. Currently, when a trader places an order, it remains in PENDING status indefinitely with no mechanism for farmers to respond. This enhancement will provide farmers with the ability to review orders and make fulfillment decisions, which will update the order status to CONFIRMED (if accepted) or REJECTED (if declined), providing traders with clear order status updates.

## Glossary

- **Order Management System**: The FarmDirect platform component that handles order lifecycle and status transitions
- **Farmer Dashboard**: The web interface where farmers view and manage their products and orders
- **Order Status**: The current state of an order (PENDING, CONFIRMED, REJECTED, COMPLETED)
- **Trader**: A user with TRADER role who purchases products from farmers
- **Farmer**: A user with FARMER role who lists products and fulfills orders

## Requirements

### Requirement 1: Farmer Order List View

**User Story:** As a farmer, I want to view all orders placed for my products, so that I can see which traders want to purchase from me.

#### Acceptance Criteria

1. WHEN a farmer accesses the "My Orders" page, THE Order Management System SHALL display all orders where the farmer is the product owner
2. WHEN displaying each order, THE Order Management System SHALL show order ID, trader name, product name, quantity, total amount, order date, and current status
3. WHEN the orders list loads, THE Order Management System SHALL sort orders by order date in descending order
4. WHEN there are orders with PENDING status, THE Order Management System SHALL display them prominently at the top of the list
5. IF there are no orders for the farmer's products, THEN THE Order Management System SHALL display an empty state message

### Requirement 2: Order Action Controls

**User Story:** As a farmer, I want to accept or reject pending orders, so that I can confirm which orders I can fulfill and decline those I cannot.

#### Acceptance Criteria

1. WHEN an order has PENDING status, THE Farmer Dashboard SHALL display both "Accept" and "Reject" action buttons
2. WHEN an order has CONFIRMED status, THE Farmer Dashboard SHALL NOT display action buttons
3. WHEN an order has REJECTED status, THE Farmer Dashboard SHALL NOT display action buttons
4. WHEN an order has COMPLETED status, THE Farmer Dashboard SHALL NOT display action buttons
5. WHEN a farmer views orders on mobile devices, THE Farmer Dashboard SHALL display action buttons in a touch-friendly layout

### Requirement 3: Accept Order Functionality

**User Story:** As a farmer, I want to accept an order, so that the trader knows I will fulfill their purchase request.

#### Acceptance Criteria

1. WHEN a farmer clicks the "Accept" button on a PENDING order, THE Order Management System SHALL update the order status to CONFIRMED
2. WHEN an order status changes to CONFIRMED, THE Order Management System SHALL update the order's updatedAt timestamp
3. WHEN an order is accepted, THE Farmer Dashboard SHALL display a success notification
4. WHEN an order is accepted, THE Farmer Dashboard SHALL remove the action buttons from that order
5. WHEN an order is accepted, THE Order Management System SHALL make the status change visible to the trader immediately

### Requirement 4: Reject Order Functionality

**User Story:** As a farmer, I want to reject an order, so that traders know I cannot fulfill their request and can look for alternatives.

#### Acceptance Criteria

1. WHEN a farmer clicks the "Reject" button on a PENDING order, THE Order Management System SHALL update the order status to REJECTED
2. WHEN an order status changes to REJECTED, THE Order Management System SHALL update the order's updatedAt timestamp
3. WHEN an order is rejected, THE Farmer Dashboard SHALL display a success notification
4. WHEN an order is rejected, THE Farmer Dashboard SHALL remove the action buttons from that order
5. WHEN an order is rejected, THE Order Management System SHALL make the status change visible to the trader immediately

### Requirement 5: Backend API for Order Status Updates

**User Story:** As a system, I need to provide secure API endpoints for farmers to update order status, so that only the farmer who owns the product can accept or reject orders.

#### Acceptance Criteria

1. WHEN a farmer makes a PATCH request to `/api/orders/:orderId/accept`, THE Order Management System SHALL update the order status to CONFIRMED
2. WHEN a farmer makes a PATCH request to `/api/orders/:orderId/reject`, THE Order Management System SHALL update the order status to REJECTED
3. WHEN a non-farmer user attempts to accept or reject an order, THEN THE Order Management System SHALL return a 403 Forbidden error
4. WHEN a farmer attempts to update an order for a product they do not own, THEN THE Order Management System SHALL return a 403 Forbidden error
5. WHEN a farmer attempts to update an order that is not in PENDING status, THEN THE Order Management System SHALL return a 400 Bad Request error
6. WHEN an order status is successfully updated, THE Order Management System SHALL return the updated order object with a 200 OK response

### Requirement 6: Order Status Validation

**User Story:** As a system, I need to enforce valid order status transitions, so that order workflow integrity is maintained.

#### Acceptance Criteria

1. WHEN an order is in PENDING status, THE Order Management System SHALL allow transitions to CONFIRMED or REJECTED
2. WHEN an order is in CONFIRMED status, THE Order Management System SHALL NOT allow transitions back to PENDING or REJECTED
3. WHEN an order is in REJECTED status, THE Order Management System SHALL NOT allow transitions to any other status
4. WHEN an order is in COMPLETED status, THE Order Management System SHALL NOT allow transitions to any other status
5. WHEN an invalid status transition is attempted, THEN THE Order Management System SHALL return a 400 Bad Request error with a descriptive message

### Requirement 7: Trader Order Status Visibility

**User Story:** As a trader, I want to see updated order statuses, so that I know whether my orders have been confirmed or rejected by farmers.

#### Acceptance Criteria

1. WHEN a trader views their orders list, THE Order Management System SHALL display the current status for each order
2. WHEN an order status changes from PENDING to CONFIRMED, THE Order Management System SHALL display the CONFIRMED status to the trader
3. WHEN an order status changes from PENDING to REJECTED, THE Order Management System SHALL display the REJECTED status to the trader
4. WHEN displaying order status, THE Order Management System SHALL use distinct visual indicators (colors, badges) for each status
5. WHEN a trader refreshes their orders page, THE Order Management System SHALL show the most current order statuses

### Requirement 8: Order Status Model Extension

**User Story:** As a system, I need to support the REJECTED status in the order data model, so that rejected orders can be properly tracked and displayed.

#### Acceptance Criteria

1. WHEN defining the Order schema, THE Order Management System SHALL include REJECTED as a valid status value
2. WHEN querying orders, THE Order Management System SHALL support filtering by REJECTED status
3. WHEN displaying order statistics, THE Order Management System SHALL include counts of REJECTED orders
4. WHEN an order has REJECTED status, THE Order Management System SHALL persist this status in the database
5. WHEN validating order status values, THE Order Management System SHALL accept PENDING, CONFIRMED, REJECTED, and COMPLETED as valid values

### Requirement 9: Optimistic UI Updates

**User Story:** As a farmer, I want immediate visual feedback when I accept or reject an order, so that the interface feels responsive even if the network is slow.

#### Acceptance Criteria

1. WHEN a farmer clicks "Accept" or "Reject", THE Farmer Dashboard SHALL immediately update the UI to reflect the new status
2. WHEN the API request fails, THE Farmer Dashboard SHALL revert the UI to the previous state
3. WHEN the API request fails, THE Farmer Dashboard SHALL display an error notification
4. WHEN the API request succeeds, THE Farmer Dashboard SHALL keep the updated UI state
5. WHEN updating order status, THE Farmer Dashboard SHALL disable action buttons to prevent duplicate requests

### Requirement 10: Responsive Design for Order Actions

**User Story:** As a farmer using different devices, I want the order management interface to work well on mobile, tablet, and desktop, so that I can manage orders from any device.

#### Acceptance Criteria

1. WHEN a farmer views orders on desktop, THE Farmer Dashboard SHALL display action buttons inline with order details
2. WHEN a farmer views orders on tablet, THE Farmer Dashboard SHALL display action buttons in a touch-friendly size
3. WHEN a farmer views orders on mobile, THE Farmer Dashboard SHALL stack action buttons vertically for easy tapping
4. WHEN a farmer taps action buttons on touch devices, THE Farmer Dashboard SHALL provide visual feedback (button press state)
5. WHEN displaying order cards on mobile, THE Farmer Dashboard SHALL ensure all information and actions are easily accessible without horizontal scrolling
