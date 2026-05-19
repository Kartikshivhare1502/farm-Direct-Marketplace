# Design Document

## Overview

This feature adds comprehensive order management capabilities for administrators in the FarmDirect platform. The design extends the existing admin functionality to include viewing, filtering, and monitoring all orders placed by traders across the platform. This enhancement follows the established patterns in the codebase, utilizing the existing Order model, React Query hooks, and Shadcn UI components.

The implementation will add:

- A new backend API endpoint (`GET /api/admin/orders`) for retrieving all orders
- A new frontend page (`AdminOrders.tsx`) with table and card views
- Filtering capabilities by status, trader, farmer, and product
- Navigation integration in the admin dashboard and sidebar
- Responsive design matching the existing TraderOrders pattern

## Architecture

### High-Level Component Flow

```
┌─────────────────────────────────────────────────────────┐
│              Admin Dashboard (Frontend)                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  AdminDashboard.tsx                               │  │
│  │  - Add "All Orders" card/link                     │  │
│  └──────────────────────────────────────────────────┘  │
│                         │                                │
│                         ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  AdminOrders.tsx (New)                            │  │
│  │  - Table view (desktop)                           │  │
│  │  - Card view (mobile)                             │  │
│  │  - Filters (status, search)                       │  │
│  └──────────────────────────────────────────────────┘  │
│                         │                                │
│                         ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  useAdmin.ts hook                                 │  │
│  │  - useAllOrders() query                           │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                    HTTP GET /api/admin/orders
                          │
                          ▼
```

┌─────────────────────────────────────────────────────────┐
│ Backend (Express + TypeScript) │
│ ┌──────────────────────────────────────────────────┐ │
│ │ adminRoutes.ts │ │
│ │ GET /api/admin/orders │ │
│ │ - authenticate middleware │ │
│ │ - requireRole("ADMIN") middleware │ │
│ └──────────────────────────────────────────────────┘ │
│ │ │
│ ▼ │
│ ┌──────────────────────────────────────────────────┐ │
│ │ adminController.ts │ │
│ │ - getAllOrders() │ │
│ │ - Apply filters from query params │ │
│ │ - Populate trader, farmer, product │ │
│ └──────────────────────────────────────────────────┘ │
│ │ │
│ ▼ │
│ ┌──────────────────────────────────────────────────┐ │
│ │ Order Model (Mongoose) │ │
│ │ - Query with population │ │
│ │ - Sort by orderDate desc │ │
│ └──────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘

````

### Technology Stack Alignment

This feature uses the existing technology stack:
- **Backend**: Express.js with TypeScript, existing Order model
- **Frontend**: React 19, React Query for data fetching, Shadcn UI components
- **Styling**: Tailwind CSS with responsive utilities
- **Authentication**: Existing JWT middleware and role guards

## Components and Interfaces

### Backend Components

#### 1. Admin Controller - getAllOrders Function

**Location**: `backend/src/controllers/adminController.ts`

**Function Signature**:
```typescript
export const getAllOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void>
````

**Responsibilities**:

- Retrieve all orders from the database
- Apply optional filters from query parameters
- Populate trader, farmer, and product details
- Sort by orderDate in descending order
- Return paginated results

**Query Parameters**:

- `status`: Filter by order status (PENDING, CONFIRMED, COMPLETED)
- `search`: Search term for trader/farmer/product names
- `page`: Page number for pagination (default: 1)
- `limit`: Items per page (default: 20)

**Response Format**:

```typescript
{
  success: true,
  data: {
    orders: Order[],
    pagination: {
      total: number,
      page: number,
      limit: number,
      pages: number
    }
  }
}
```

#### 2. Admin Routes Extension

**Location**: `backend/src/routes/adminRoutes.ts`

**New Route**:

```typescript
router.get("/orders", getAllOrders);
```

**Full Path**: `GET /api/admin/orders`

**Middleware Chain**:

1. `authenticate` - Verify JWT token
2. `requireRole("ADMIN")` - Ensure user has ADMIN role
3. `getAllOrders` - Controller function

### Frontend Components

#### 1. AdminOrders Page Component

**Location**: `frontend/src/pages/admin/AdminOrders.tsx`

**Component Structure**:

```typescript
export function AdminOrders() {
  // State for filters
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Fetch orders with filters
  const { data, isLoading } = useAllOrders({
    status: statusFilter !== "ALL" ? statusFilter : undefined,
    search: searchTerm,
  });

  // Render table (desktop) and cards (mobile)
  return (
    <Layout>
      {/* Filters */}
      {/* Desktop Table */}
      {/* Mobile Cards */}
    </Layout>
  );
}
```

**Features**:

- Filter dropdown for order status
- Search input for trader/farmer/product names
- Responsive table view (desktop)
- Responsive card view (mobile)
- Empty state when no orders exist
- Loading state with skeleton

#### 2. useAdmin Hook Extension

**Location**: `frontend/src/hooks/useAdmin.ts`

**New Hook**:

```typescript
interface OrderFilters {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const useAllOrders = (filters?: OrderFilters) => {
  return useQuery({
    queryKey: ["adminOrders", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.append("status", filters.status);
      if (filters?.search) params.append("search", filters.search);
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.limit) params.append("limit", filters.limit.toString());

      const { data } = await api.get<
        ApiResponse<{
          orders: Order[];
          pagination: PaginationInfo;
        }>
      >(`/admin/orders?${params.toString()}`);

      return data.data;
    },
  });
};
```

#### 3. Admin Dashboard Enhancement

**Location**: `frontend/src/pages/admin/AdminDashboard.tsx`

**Addition**: New card for "All Orders" navigation

```typescript
<Card>
  <CardHeader>
    <ShoppingCart className="h-8 w-8 mb-2" />
    <CardTitle>All Orders</CardTitle>
    <CardDescription>View and monitor all platform orders</CardDescription>
  </CardHeader>
  <CardContent>
    <Link to="/admin/orders">
      <Button variant="outline" className="w-full">
        View Orders
      </Button>
    </Link>
  </CardContent>
</Card>
```

#### 4. Routing Configuration

**Location**: `frontend/src/App.tsx` (or routing configuration file)

**New Route**:

```typescript
<Route
  path="/admin/orders"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminOrders />
    </ProtectedRoute>
  }
/>
```

## Data Models

### Order Model (Existing)

The existing Order model already contains all necessary fields:

```typescript
interface IOrder {
  _id: ObjectId;
  productId: ObjectId; // Populated with Product details
  farmerId: ObjectId; // Populated with User (farmer) details
  traderId: ObjectId; // Populated with User (trader) details
  quantity: number;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "COMPLETED";
  orderDate: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**Populated Fields**:

- `productId` → Product { name, description, category, price, priceUnit, images }
- `farmerId` → User { name, email, phone, address }
- `traderId` → User { name, email, phone, address }

### Frontend Type Definitions

**Location**: `frontend/src/types/index.ts`

The Order type already exists and includes:

```typescript
export interface Order {
  _id: string;
  productId: string | Product;
  farmerId: string | User;
  traderId: string | User;
  quantity: number;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "COMPLETED";
  orderDate: string;
  createdAt: string;
  updatedAt: string;
}
```

## Error Handling

### Backend Error Scenarios

1. **Unauthorized Access**

   - Scenario: Non-admin user attempts to access `/api/admin/orders`
   - Response: 403 Forbidden
   - Message: "Insufficient permissions"

2. **Invalid Filter Parameters**

   - Scenario: Invalid status value provided
   - Response: 400 Bad Request
   - Message: "Invalid status filter"

3. **Database Query Failure**
   - Scenario: MongoDB connection issue
   - Response: 500 Internal Server Error
   - Message: "Failed to retrieve orders"

### Frontend Error Handling

1. **API Request Failure**

   - Display error toast notification
   - Show retry button
   - Log error for debugging

2. **Empty Results**

   - Display friendly empty state message
   - Suggest clearing filters

3. **Loading States**
   - Show skeleton loaders during data fetch
   - Disable filter controls while loading

## UI/UX Design

### Desktop Layout

**Table View** (screens ≥ 768px):

```
┌─────────────────────────────────────────────────────────┐
│ All Orders                                               │
│ Monitor all platform orders                              │
├─────────────────────────────────────────────────────────┤
│ [Status Filter ▼] [Search: trader/farmer/product...]    │
├─────────────────────────────────────────────────────────┤
│ Order ID │ Trader │ Farmer │ Product │ Qty │ Amount │ Status │ Date │
├──────────┼────────┼────────┼─────────┼─────┼────────┼────────┼──────┤
│ #12345   │ John   │ Mary   │ Tomato  │ 50  │ ₹2500  │ PENDING│ ...  │
│ #12344   │ Alice  │ Bob    │ Wheat   │ 100 │ ₹5000  │ CONFIRMED│... │
└─────────────────────────────────────────────────────────┘
```

### Mobile Layout

**Card View** (screens < 768px):

```
┌─────────────────────────────────┐
│ All Orders                       │
│ Monitor all platform orders      │
├─────────────────────────────────┤
│ [Status ▼] [Search...]          │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ Tomato          [PENDING]   │ │
│ │ Trader: John                │ │
│ │ Farmer: Mary                │ │
│ │ Qty: 50 | ₹2500             │ │
│ │ Jan 15, 2025                │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │ Wheat         [CONFIRMED]   │ │
│ │ Trader: Alice               │ │
│ │ Farmer: Bob                 │ │
│ │ Qty: 100 | ₹5000            │ │
│ │ Jan 14, 2025                │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

### Component Styling

**Filters Section**:

- Status dropdown using Shadcn Select component
- Search input using Shadcn Input component
- Flex layout with gap for spacing
- Sticky positioning on scroll (optional)

**Table Styling**:

- Shadcn Table component
- Alternating row colors for readability
- Hover effects on rows
- Badge component for status display
- Responsive column widths

**Card Styling**:

- Shadcn Card component
- Consistent spacing (padding: 1rem)
- Status badge in top-right corner
- Clear visual hierarchy with font weights
- Dividers between information sections

### Status Badge Colors

```typescript
const statusVariants = {
  PENDING: "secondary", // Gray
  CONFIRMED: "default", // Blue
  COMPLETED: "success", // Green (custom variant)
};
```

## Testing Strategy

### Backend Testing

**Unit Tests**:

1. Test `getAllOrders` controller function

   - Returns all orders when no filters applied
   - Filters by status correctly
   - Filters by search term correctly
   - Populates related documents
   - Handles pagination correctly

2. Test authorization middleware
   - Blocks non-admin users
   - Allows admin users

**Integration Tests**:

1. Test `/api/admin/orders` endpoint
   - Returns 200 with valid admin token
   - Returns 403 with non-admin token
   - Returns 401 with no token
   - Applies filters correctly
   - Returns properly formatted response

### Frontend Testing

**Component Tests**:

1. Test AdminOrders component

   - Renders table on desktop
   - Renders cards on mobile
   - Displays empty state when no orders
   - Shows loading state
   - Filters update query correctly

2. Test useAllOrders hook
   - Fetches orders successfully
   - Passes filters to API
   - Handles errors gracefully

**Manual Testing Checklist**:

- [ ] Admin can access orders page
- [ ] Non-admin cannot access orders page
- [ ] Orders display correctly in table view
- [ ] Orders display correctly in card view
- [ ] Status filter works
- [ ] Search filter works
- [ ] Pagination works (if implemented)
- [ ] Empty state displays when no orders
- [ ] Loading state displays during fetch
- [ ] Responsive design works on mobile/tablet/desktop

## Performance Considerations

### Backend Optimization

1. **Database Indexing**

   - Existing indexes on `traderId`, `farmerId`, `productId` will be utilized
   - Consider adding compound index for common filter combinations

2. **Pagination**

   - Limit results to 20 per page by default
   - Use skip/limit for efficient pagination
   - Return total count for pagination UI

3. **Population Optimization**
   - Only populate necessary fields
   - Use select to limit returned fields

### Frontend Optimization

1. **Query Caching**

   - React Query caches results automatically
   - Cache invalidation on order status changes

2. **Debounced Search**

   - Debounce search input to reduce API calls
   - Use 300ms delay

3. **Lazy Loading**
   - Consider implementing infinite scroll for large datasets
   - Load more orders as user scrolls

## Security Considerations

### Authorization

- All endpoints protected by `authenticate` middleware
- Admin-only access enforced by `requireRole("ADMIN")` middleware
- No sensitive data exposed (passwords already excluded)

### Data Privacy

- Admin can see trader and farmer contact information (necessary for support)
- No payment information exposed (not implemented in MVP)
- Audit logging for admin actions (future enhancement)

### Input Validation

- Validate filter parameters on backend
- Sanitize search terms to prevent injection
- Validate pagination parameters (page, limit)

## Future Enhancements

1. **Order Detail Modal**

   - Click order to view full details in modal
   - Show complete order history/timeline

2. **Export Functionality**

   - Export orders to CSV/Excel
   - Filter before export

3. **Advanced Filters**

   - Date range filter
   - Amount range filter
   - Location-based filter

4. **Order Status Management**

   - Allow admin to update order status
   - Add notes/comments to orders

5. **Real-time Updates**

   - WebSocket integration for live order updates
   - Notification when new orders placed

6. **Analytics Integration**

   - Link to detailed analytics for specific orders
   - Revenue trends by time period

7. **Bulk Actions**
   - Select multiple orders
   - Bulk status updates
   - Bulk export
