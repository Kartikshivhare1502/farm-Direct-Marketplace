# Design Document

## Overview

This feature adds order fulfillment capabilities for farmers in the FarmDirect platform. Currently, when traders place orders, they remain in PENDING status indefinitely with no mechanism for farmers to respond. This design introduces accept/reject functionality, allowing farmers to confirm orders they can fulfill or decline those they cannot.

The implementation will:

- Add REJECTED as a new order status to the Order model
- Create two new API endpoints for accepting and rejecting orders
- Add action buttons to the FarmerOrders page for PENDING orders
- Implement optimistic UI updates for responsive user experience
- Update the trader's order view to reflect status changes

This follows the existing patterns in the codebase: Express.js controllers, React Query hooks, and Shadcn UI components.

## Architecture

### High-Level Component Flow

```
┌─────────────────────────────────────────────────────────┐
│              Farmer Dashboard (Frontend)                 │
│  ┌──────────────────────────────────────────────────┐  │
│  │  FarmerOrders.tsx                                 │  │
│  │  - Display received orders                        │  │
│  │  - Show Accept/Reject buttons for PENDING        │  │
│  │  - Optimistic UI updates                          │  │
│  └──────────────────────────────────────────────────┘  │
│                         │                                │
│                         ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  useOrders.ts hook                                │  │
│  │  - useAcceptOrder() mutation                      │  │
│  │  - useRejectOrder() mutation                      │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
              HTTP PATCH /api/orders/:id/accept
              HTTP PATCH /api/orders/:id/reject
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Backend (Express + TypeScript)              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  orderRoutes.ts                                   │  │
│  │  PATCH /api/orders/:id/accept                     │  │
│  │  PATCH /api/orders/:id/reject                     │  │
│  │  - authenticate middleware                        │  │
│  │  - requireRole("FARMER") middleware               │  │
│  └──────────────────────────────────────────────────┘  │
│                         │                                │
│                         ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  orderController.ts                               │  │
│  │  - acceptOrder()                                  │  │
│  │  - rejectOrder()                                  │  │
│  │  - Validate farmer owns product                   │  │
│  │  - Validate order is PENDING                      │  │
│  │  - Update status                                  │  │
│  └──────────────────────────────────────────────────┘  │
│                         │                                │
│                         ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Order Model (Mongoose)                           │  │
│  │  - Add REJECTED to status enum                    │  │
│  │  - Update order status                            │  │
│  │  - Timestamps auto-updated                        │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Trader Dashboard (Frontend)                 │
│  ┌──────────────────────────────────────────────────┐  │
│  │  TraderOrders.tsx                                 │  │
│  │  - Display placed orders                          │  │
│  │  - Show updated status (CONFIRMED/REJECTED)       │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Order Status State Machine

```
┌─────────┐
│ PENDING │ (Initial state when trader places order)
└────┬────┘
     │
     ├─── Farmer accepts ──→ ┌───────────┐
     │                        │ CONFIRMED │
     │                        └─────┬─────┘
     │                              │
     │                              └──→ ┌───────────┐
     │                                   │ COMPLETED │
     │                                   └───────────┘
     │
     └─── Farmer rejects ──→ ┌──────────┐
                              │ REJECTED │ (Terminal state)
                              └──────────┘

Valid Transitions:
- PENDING → CONFIRMED (farmer accepts)
- PENDING → REJECTED (farmer rejects)
- CONFIRMED → COMPLETED (future: delivery confirmation)

Invalid Transitions:
- REJECTED → any status (terminal)
- CONFIRMED → PENDING or REJECTED
- COMPLETED → any status (terminal)
```

## Components and Interfaces

### Backend Components

#### 1. Order Model Extension

**Location**: `backend/src/models/Order.ts`

**Changes**:

```typescript
// Update OrderStatus type
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'COMPLETED';

// Update schema enum
status: {
  type: String,
  enum: ['PENDING', 'CONFIRMED', 'REJECTED', 'COMPLETED'],
  default: 'PENDING',
}
```

#### 2. Order Controller - New Functions

**Location**: `backend/src/controllers/orderController.ts`

**Function: acceptOrder**

```typescript
export const acceptOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const farmerId = req.user!._id;

    // Find order and populate product to check ownership
    const order = await Order.findById(id).populate("productId");

    if (!order) {
      throw new NotFoundError("Order");
    }

    // Verify farmer owns the product
    const product = order.productId as any;
    if (product.farmerId.toString() !== farmerId.toString()) {
      throw new UnauthorizedError(
        "You can only accept orders for your own products"
      );
    }

    // Verify order is in PENDING status
    if (order.status !== "PENDING") {
      throw new ValidationError(
        `Cannot accept order with status ${order.status}`
      );
    }

    // Update status to CONFIRMED
    order.status = "CONFIRMED";
    await order.save();

    // Populate for response
    const populatedOrder = await Order.findById(order._id)
      .populate("productId", "name price priceUnit images")
      .populate("farmerId", "name phone address email")
      .populate("traderId", "name phone address email");

    res.status(200).json({
      success: true,
      message: "Order accepted successfully",
      data: { order: populatedOrder },
    });
  } catch (error) {
    next(error);
  }
};
```

**Function: rejectOrder**

```typescript
export const rejectOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const farmerId = req.user!._id;

    // Find order and populate product to check ownership
    const order = await Order.findById(id).populate("productId");

    if (!order) {
      throw new NotFoundError("Order");
    }

    // Verify farmer owns the product
    const product = order.productId as any;
    if (product.farmerId.toString() !== farmerId.toString()) {
      throw new UnauthorizedError(
        "You can only reject orders for your own products"
      );
    }

    // Verify order is in PENDING status
    if (order.status !== "PENDING") {
      throw new ValidationError(
        `Cannot reject order with status ${order.status}`
      );
    }

    // Update status to REJECTED
    order.status = "REJECTED";
    await order.save();

    // Populate for response
    const populatedOrder = await Order.findById(order._id)
      .populate("productId", "name price priceUnit images")
      .populate("farmerId", "name phone address email")
      .populate("traderId", "name phone address email");

    res.status(200).json({
      success: true,
      message: "Order rejected successfully",
      data: { order: populatedOrder },
    });
  } catch (error) {
    next(error);
  }
};
```

#### 3. Order Routes Extension

**Location**: `backend/src/routes/orderRoutes.ts`

**New Routes**:

```typescript
/**
 * @swagger
 * /api/orders/{id}/accept:
 *   patch:
 *     tags: [Orders]
 *     summary: Accept a pending order (Farmer only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order accepted successfully
 *       400:
 *         description: Order is not in PENDING status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the product owner
 *       404:
 *         description: Order not found
 */
router.patch("/:id/accept", authenticate, requireRole("FARMER"), acceptOrder);

/**
 * @swagger
 * /api/orders/{id}/reject:
 *   patch:
 *     tags: [Orders]
 *     summary: Reject a pending order (Farmer only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order rejected successfully
 *       400:
 *         description: Order is not in PENDING status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the product owner
 *       404:
 *         description: Order not found
 */
router.patch("/:id/reject", authenticate, requireRole("FARMER"), rejectOrder);
```

### Frontend Components

#### 1. useOrders Hook Extension

**Location**: `frontend/src/hooks/useOrders.ts`

**New Hooks**:

```typescript
export const useAcceptOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      const { data } = await api.patch<ApiResponse<{ order: Order }>>(
        `/orders/${orderId}/accept`
      );
      return data.data.order;
    },
    onMutate: async (orderId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["receivedOrders"] });

      // Snapshot previous value
      const previousOrders = queryClient.getQueryData<Order[]>([
        "receivedOrders",
      ]);

      // Optimistically update
      queryClient.setQueryData<Order[]>(["receivedOrders"], (old) =>
        old?.map((order) =>
          order._id === orderId
            ? { ...order, status: "CONFIRMED" as const }
            : order
        )
      );

      return { previousOrders };
    },
    onError: (err, orderId, context) => {
      // Rollback on error
      if (context?.previousOrders) {
        queryClient.setQueryData(["receivedOrders"], context.previousOrders);
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["receivedOrders"] });
    },
  });
};

export const useRejectOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      const { data } = await api.patch<ApiResponse<{ order: Order }>>(
        `/orders/${orderId}/reject`
      );
      return data.data.order;
    },
    onMutate: async (orderId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["receivedOrders"] });

      // Snapshot previous value
      const previousOrders = queryClient.getQueryData<Order[]>([
        "receivedOrders",
      ]);

      // Optimistically update
      queryClient.setQueryData<Order[]>(["receivedOrders"], (old) =>
        old?.map((order) =>
          order._id === orderId
            ? { ...order, status: "REJECTED" as const }
            : order
        )
      );

      return { previousOrders };
    },
    onError: (err, orderId, context) => {
      // Rollback on error
      if (context?.previousOrders) {
        queryClient.setQueryData(["receivedOrders"], context.previousOrders);
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["receivedOrders"] });
    },
  });
};
```

#### 2. FarmerOrders Component Enhancement

**Location**: `frontend/src/pages/farmer/FarmerOrders.tsx`

**Key Changes**:

1. Import new hooks and toast
2. Add action button handlers
3. Add action buttons to table and card views
4. Update status badge styling

**Action Buttons Component**:

```typescript
interface OrderActionsProps {
  order: Order;
  onAccept: (orderId: string) => void;
  onReject: (orderId: string) => void;
  isAccepting: boolean;
  isRejecting: boolean;
}

function OrderActions({
  order,
  onAccept,
  onReject,
  isAccepting,
  isRejecting,
}: OrderActionsProps) {
  if (order.status !== "PENDING") {
    return null;
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        onClick={() => onAccept(order._id)}
        disabled={isAccepting || isRejecting}
      >
        {isAccepting ? "Accepting..." : "Accept"}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onReject(order._id)}
        disabled={isAccepting || isRejecting}
      >
        {isRejecting ? "Rejecting..." : "Reject"}
      </Button>
    </div>
  );
}
```

**Status Badge Styling**:

```typescript
function getStatusVariant(status: string) {
  switch (status) {
    case "PENDING":
      return "secondary"; // Gray
    case "CONFIRMED":
      return "default"; // Blue
    case "REJECTED":
      return "destructive"; // Red
    case "COMPLETED":
      return "outline"; // Green (or create custom variant)
    default:
      return "secondary";
  }
}
```

#### 3. Type Definitions Update

**Location**: `frontend/src/types/index.ts`

**Update Order Type**:

```typescript
export interface Order {
  _id: string;
  productId: string | Product;
  farmerId: string | User;
  traderId: string | User;
  quantity: number;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "COMPLETED";
  orderDate: string;
  createdAt: string;
  updatedAt: string;
}
```

## Data Models

### Order Model Schema

```typescript
{
  _id: ObjectId,
  productId: ObjectId (ref: Product),
  farmerId: ObjectId (ref: User),
  traderId: ObjectId (ref: User),
  quantity: Number,
  totalAmount: Number,
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'COMPLETED',
  orderDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Status Enum Values**:

- `PENDING`: Initial state when trader places order
- `CONFIRMED`: Farmer has accepted the order
- `REJECTED`: Farmer has declined the order (terminal state)
- `COMPLETED`: Order has been fulfilled and delivered (future feature)

## Error Handling

### Backend Error Scenarios

1. **Order Not Found**

   - Status: 404 Not Found
   - Message: "Order not found"
   - Occurs when: Invalid order ID provided

2. **Unauthorized Product Access**

   - Status: 403 Forbidden
   - Message: "You can only accept/reject orders for your own products"
   - Occurs when: Farmer tries to update order for product they don't own

3. **Invalid Status Transition**

   - Status: 400 Bad Request
   - Message: "Cannot accept/reject order with status {current_status}"
   - Occurs when: Trying to update non-PENDING order

4. **Authentication Failure**

   - Status: 401 Unauthorized
   - Message: "User not authenticated"
   - Occurs when: No valid JWT token provided

5. **Role Authorization Failure**
   - Status: 403 Forbidden
   - Message: "Insufficient permissions"
   - Occurs when: Non-farmer tries to access farmer endpoints

### Frontend Error Handling

1. **API Request Failure**

   - Display error toast with message from API
   - Rollback optimistic update
   - Keep action buttons enabled for retry

2. **Network Error**

   - Display "Network error. Please try again" toast
   - Rollback optimistic update
   - Suggest checking internet connection

3. **Validation Error**
   - Display specific validation message
   - Example: "This order has already been processed"

## UI/UX Design

### Desktop Layout (≥768px)

**Table View with Actions**:

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Received Orders                                                             │
│ Orders from traders for your products                                       │
├────────────────────────────────────────────────────────────────────────────┤
│ Product  │ Trader      │ Quantity │ Amount │ Status    │ Date       │ Actions │
├──────────┼─────────────┼──────────┼────────┼───────────┼────────────┼─────────┤
│ Tomato   │ John Doe    │ 50       │ ₹2500  │ [PENDING] │ Jan 15     │ [Accept]│
│          │ 9876543210  │          │        │           │            │ [Reject]│
├──────────┼─────────────┼──────────┼────────┼───────────┼────────────┼─────────┤
│ Wheat    │ Alice Smith │ 100      │ ₹5000  │[CONFIRMED]│ Jan 14     │         │
│          │ 9876543211  │          │        │           │            │         │
├──────────┼─────────────┼──────────┼────────┼───────────┼────────────┼─────────┤
│ Rice     │ Bob Johnson │ 75       │ ₹3750  │ [REJECTED]│ Jan 13     │         │
│          │ 9876543212  │          │        │           │            │         │
└────────────────────────────────────────────────────────────────────────────┘
```

### Mobile Layout (<768px)

**Card View with Actions**:

```
┌─────────────────────────────────────┐
│ Received Orders                      │
│ Orders from traders for your products│
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ Tomato          [PENDING]       │ │
│ │ Jan 15, 2025                    │ │
│ │                                 │ │
│ │ Trader: John Doe                │ │
│ │ Phone: 9876543210               │ │
│ │ Quantity: 50                    │ │
│ │ Amount: ₹2500                   │ │
│ │                                 │ │
│ │ [Accept Order]  [Reject Order]  │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ Wheat         [CONFIRMED]       │ │
│ │ Jan 14, 2025                    │ │
│ │                                 │ │
│ │ Trader: Alice Smith             │ │
│ │ Phone: 9876543211               │ │
│ │ Quantity: 100                   │ │
│ │ Amount: ₹5000                   │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### Component Styling

**Action Buttons**:

- Accept: Primary button (blue background)
- Reject: Outline button (border only)
- Size: Small (`size="sm"`)
- Spacing: 0.5rem gap between buttons
- Disabled state: Reduced opacity, no hover effect
- Loading state: Show "Accepting..." or "Rejecting..." text

**Status Badges**:

```typescript
PENDING: secondary (gray)
CONFIRMED: default (blue)
REJECTED: destructive (red)
COMPLETED: outline (green border)
```

**Toast Notifications**:

- Success: Green background, checkmark icon
- Error: Red background, X icon
- Duration: 3 seconds
- Position: Bottom-right corner

### Responsive Behavior

**Breakpoints**:

- Mobile: < 768px (card view)
- Desktop: ≥ 768px (table view)

**Touch Targets**:

- Minimum button height: 44px on mobile
- Minimum button width: 88px on mobile
- Adequate spacing between buttons: 8px

## Testing Strategy

### Backend Testing

**Unit Tests** (`orderController.test.ts`):

1. `acceptOrder` function:

   - ✓ Successfully accepts PENDING order
   - ✓ Returns 404 for non-existent order
   - ✓ Returns 403 when farmer doesn't own product
   - ✓ Returns 400 when order is not PENDING
   - ✓ Updates status to CONFIRMED
   - ✓ Updates updatedAt timestamp

2. `rejectOrder` function:
   - ✓ Successfully rejects PENDING order
   - ✓ Returns 404 for non-existent order
   - ✓ Returns 403 when farmer doesn't own product
   - ✓ Returns 400 when order is not PENDING
   - ✓ Updates status to REJECTED
   - ✓ Updates updatedAt timestamp

**Integration Tests** (`orderRoutes.test.ts`):

1. `PATCH /api/orders/:id/accept`:

   - ✓ Returns 200 with valid farmer token
   - ✓ Returns 401 with no token
   - ✓ Returns 403 with trader token
   - ✓ Returns 403 with different farmer's token
   - ✓ Returns properly formatted response

2. `PATCH /api/orders/:id/reject`:
   - ✓ Returns 200 with valid farmer token
   - ✓ Returns 401 with no token
   - ✓ Returns 403 with trader token
   - ✓ Returns 403 with different farmer's token
   - ✓ Returns properly formatted response

### Frontend Testing

**Component Tests** (`FarmerOrders.test.tsx`):

1. Order display:

   - ✓ Renders orders list
   - ✓ Shows action buttons for PENDING orders
   - ✓ Hides action buttons for CONFIRMED orders
   - ✓ Hides action buttons for REJECTED orders
   - ✓ Displays correct status badges

2. Accept functionality:

   - ✓ Calls accept mutation on button click
   - ✓ Shows loading state during request
   - ✓ Displays success toast on success
   - ✓ Displays error toast on failure
   - ✓ Updates UI optimistically

3. Reject functionality:
   - ✓ Calls reject mutation on button click
   - ✓ Shows loading state during request
   - ✓ Displays success toast on success
   - ✓ Displays error toast on failure
   - ✓ Updates UI optimistically

**Hook Tests** (`useOrders.test.ts`):

1. `useAcceptOrder`:

   - ✓ Makes correct API call
   - ✓ Invalidates query cache on success
   - ✓ Performs optimistic update
   - ✓ Rolls back on error

2. `useRejectOrder`:
   - ✓ Makes correct API call
   - ✓ Invalidates query cache on success
   - ✓ Performs optimistic update
   - ✓ Rolls back on error

### Manual Testing Checklist

**Farmer Flow**:

- [ ] Farmer can view received orders
- [ ] PENDING orders show Accept/Reject buttons
- [ ] CONFIRMED orders don't show action buttons
- [ ] REJECTED orders don't show action buttons
- [ ] Accept button updates status to CONFIRMED
- [ ] Reject button updates status to REJECTED
- [ ] Success toast appears on accept
- [ ] Success toast appears on reject
- [ ] Error toast appears on failure
- [ ] UI updates optimistically
- [ ] UI rolls back on error
- [ ] Buttons are disabled during request
- [ ] Mobile layout works correctly
- [ ] Desktop layout works correctly

**Trader Flow**:

- [ ] Trader can see updated order status
- [ ] CONFIRMED status displays correctly
- [ ] REJECTED status displays correctly
- [ ] Status badge colors are correct

**Security**:

- [ ] Trader cannot accept/reject orders
- [ ] Farmer cannot accept orders for other farmers' products
- [ ] Cannot update non-PENDING orders
- [ ] Unauthenticated users are blocked

## Performance Considerations

### Backend Optimization

1. **Database Queries**:

   - Use existing indexes on `farmerId` for fast order lookup
   - Populate only necessary fields to reduce payload size
   - Single database write per status update

2. **Validation**:
   - Check order status before product ownership (fail fast)
   - Use lean queries when only checking existence

### Frontend Optimization

1. **Optimistic Updates**:

   - Immediate UI feedback without waiting for server
   - Reduces perceived latency
   - Automatic rollback on error

2. **Query Caching**:

   - React Query caches order list
   - Invalidation only on successful mutation
   - Reduces unnecessary API calls

3. **Component Rendering**:
   - Conditional rendering of action buttons
   - Memoize status badge variant calculation
   - Avoid re-renders during loading states

## Security Considerations

### Authorization

1. **Role-Based Access**:

   - Only farmers can accept/reject orders
   - Enforced at route level with `requireRole('FARMER')`

2. **Ownership Verification**:

   - Farmer must own the product to update order
   - Checked in controller before status update
   - Prevents cross-farmer order manipulation

3. **Status Transition Validation**:
   - Only PENDING orders can be updated
   - Prevents manipulation of completed orders
   - Maintains order workflow integrity

### Data Integrity

1. **Atomic Updates**:

   - Single database operation per status change
   - Mongoose timestamps auto-updated
   - No race conditions with concurrent requests

2. **Input Validation**:
   - Order ID validated as MongoDB ObjectId
   - Status transitions validated before save
   - Error responses don't leak sensitive data

## Future Enhancements

1. **Notification System**:

   - Email notification to trader when order accepted/rejected
   - Push notifications for mobile app
   - In-app notification center

2. **Rejection Reasons**:

   - Optional text field for rejection reason
   - Helps traders understand why order was declined
   - Improves communication

3. **Partial Acceptance**:

   - Allow farmer to accept with reduced quantity
   - Useful when full quantity not available
   - Creates better user experience

4. **Auto-Rejection**:

   - Automatically reject orders after X days
   - Prevents indefinite PENDING status
   - Configurable timeout period

5. **Order History**:

   - Track status change history
   - Show who made changes and when
   - Audit trail for disputes

6. **Bulk Actions**:

   - Accept/reject multiple orders at once
   - Useful for farmers with many orders
   - Improves efficiency

7. **Analytics**:
   - Track acceptance/rejection rates
   - Identify patterns in rejected orders
   - Help farmers optimize inventory
