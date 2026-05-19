# Design Document

## Overview

This design document outlines the comprehensive modernization of the FarmDirect marketplace frontend. The redesign focuses on creating a minimal, modern, enterprise-grade user interface using shadcn UI components, implementing robust error handling, simplifying navigation, and enhancing the admin experience. The design prioritizes consistency, accessibility, usability, and professional aesthetics while maintaining the existing React + TypeScript + Vite architecture.

## Architecture

### Design System Foundation

The application will use a centralized design system built on shadcn UI and Tailwind CSS:

- **Theme Configuration**: use the existing `index.css` with custom design tokens for colors, spacing, typography, and shadows
- **Component Library**: Leverage shadcn UI components with consistent styling and behavior
- **Design Tokens**: Define CSS variables in `index.css` for colors, spacing scales, and typography
- **Responsive Grid System**: Use Tailwind's responsive utilities with mobile-first approach

### Error Handling Architecture

Implement a multi-layered error handling system:

1. **API Layer** (`lib/api.ts`): Enhanced axios interceptors to parse backend error responses
2. **Error Utility** (`lib/errorHandler.ts`): Centralized error parsing and formatting
3. **Form Validation**: React Hook Form with Zod schema validation
4. **UI Feedback**: Toast notifications (Sonner) for global errors, inline messages for field errors
5. **Error Boundaries**: React Error Boundaries for catastrophic failures

### Navigation Architecture

Simplified role-based navigation system:

- **Unified Sidebar**: Replace complex navigation with a clean sidebar component
- **Role-Based Menu Items**: Dynamic menu generation based on user role
- **Active State Management**: Visual indicators for current page
- **Mobile-First**: Collapsible sidebar for mobile devices

### State Management

- **React Query**: Continue using for server state management
- **Context API**: Auth context for user state
- **Local State**: Component-level state with useState/useReducer
- **Form State**: React Hook Form for complex forms

## Components and Interfaces

### Core Layout Components

#### 1. AppShell Component

A new unified layout component that wraps all authenticated pages:

```typescript
interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  actions?: React.ReactNode;
}
```

Features:

- Responsive sidebar navigation
- Header with breadcrumbs and page title
- Content area with consistent padding
- Mobile hamburger menu

#### 2. Sidebar Component

Role-based navigation sidebar:

```typescript
interface SidebarProps {
  role: "FARMER" | "TRADER" | "ADMIN";
  currentPath: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}
```

Navigation structure:

- **Farmer**: Dashboard, My Products, Orders
- **Trader**: Browse Products, My Orders
- **Admin**: Dashboard, Orders (All), Pending Approvals, Users

#### 3. Enhanced Navbar Component

Simplified public-facing navbar:

- Logo and brand
- Browse Products link
- Login/Register or User menu
- Mobile responsive

### Form Components

#### 1. FormField Component

Wrapper for form inputs with integrated error display:

```typescript
interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  description?: string;
  children: React.ReactNode;
}
```

#### 2. Form Integration with React Hook Form

All forms will use React Hook Form with Zod validation:

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormData = z.infer<typeof schema>;
```

### Error Display Components

#### 1. ErrorAlert Component

Reusable alert for displaying errors:

```typescript
interface ErrorAlertProps {
  title?: string;
  message: string;
  variant?: "error" | "warning" | "info";
}
```

#### 2. FieldError Component

Inline field error display:

```typescript
interface FieldErrorProps {
  message?: string;
}
```

### Admin Components

#### 1. AllOrdersTable Component

Comprehensive orders table for admin:

```typescript
interface AllOrdersTableProps {
  orders: Order[];
  isLoading: boolean;
  onFilterChange: (filters: OrderFilters) => void;
}

interface OrderFilters {
  status?: OrderStatus;
  dateFrom?: Date;
  dateTo?: Date;
  searchTerm?: string;
}
```

Features:

- Sortable columns
- Status filters
- Search by order ID, farmer, or trader
- Pagination
- Export functionality

#### 2. OrderDetailDialog Component

Modal for viewing order details:

```typescript
interface OrderDetailDialogProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}
```

### Loading States

#### 1. Skeleton Components

- **TableSkeleton**: For data tables
- **CardSkeleton**: For card grids
- **FormSkeleton**: For forms loading

#### 2. LoadingButton Component

Enhanced button with loading state:

```typescript
interface LoadingButtonProps extends ButtonProps {
  loading?: boolean;
  loadingText?: string;
}
```

## Data Models

### Error Response Model

Standardized error response from backend:

```typescript
interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  details?: Record<string, string[]>; // Field-level errors
}
```

### Form Validation Schemas

Using Zod for type-safe validation:

```typescript
// Login Schema
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Product Schema
const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1, "Category is required"),
  price: z.number().positive("Price must be positive"),
  priceUnit: z.enum(["per kg", "per quintal", "per nos"]),
  quantity: z.number().int().positive("Quantity must be positive"),
});

// Order Schema
const orderSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive("Quantity must be positive"),
  deliveryAddress: z.string().min(10, "Address must be at least 10 characters"),
});
```

### Enhanced Order Model

Extended order model for admin view:

```typescript
interface OrderWithDetails extends Order {
  trader: {
    id: string;
    name: string;
    email: string;
  };
  farmer: {
    id: string;
    name: string;
    email: string;
  };
  product: {
    id: string;
    name: string;
    category: string;
  };
}
```

## Error Handling

### API Error Handler Utility

Create `lib/errorHandler.ts`:

```typescript
export function parseApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;

    // Handle structured errors
    if (apiError?.details) {
      const fieldErrors = Object.entries(apiError.details)
        .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
        .join("; ");
      return fieldErrors;
    }

    // Handle simple message
    if (apiError?.message) {
      return apiError.message;
    }

    // Handle HTTP status codes
    if (error.response?.status === 404) {
      return "Resource not found";
    }
    if (error.response?.status === 403) {
      return "You do not have permission to perform this action";
    }
    if (error.response?.status === 500) {
      return "Server error. Please try again later";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred";
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    if (apiError?.details) {
      return Object.entries(apiError.details).reduce(
        (acc, [field, messages]) => {
          acc[field] = messages[0]; // Take first error message
          return acc;
        },
        {} as Record<string, string>
      );
    }
  }
  return {};
}
```

### Enhanced API Interceptor

Update `lib/api.ts`:

```typescript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      toast.error("Session expired. Please login again.");
    }

    // Handle 403 - Forbidden
    if (error.response?.status === 403) {
      toast.error("You do not have permission to perform this action");
    }

    // Handle network errors
    if (!error.response) {
      toast.error("Network error. Please check your connection.");
    }

    return Promise.reject(error);
  }
);
```

### Form Error Handling Pattern

Standard pattern for handling form submissions:

```typescript
const onSubmit = async (data: FormData) => {
  try {
    await mutation.mutateAsync(data);
    toast.success("Success message");
    navigate("/success-route");
  } catch (error) {
    // Parse and display errors
    const errorMessage = parseApiError(error);
    toast.error(errorMessage);

    // Set field-level errors if available
    const fieldErrors = getFieldErrors(error);
    Object.entries(fieldErrors).forEach(([field, message]) => {
      form.setError(field as any, { message });
    });
  }
};
```

## Testing Strategy

### Component Testing

- **Unit Tests**: Test individual components with React Testing Library
- **Integration Tests**: Test form submissions and error handling flows
- **Accessibility Tests**: Use jest-axe for a11y compliance

### Error Handling Tests

Test scenarios:

1. Network errors (offline mode)
2. 400 Bad Request with field errors
3. 401 Unauthorized (session expiry)
4. 403 Forbidden (permission denied)
5. 404 Not Found
6. 500 Internal Server Error
7. Timeout errors

### Visual Regression Testing

- Use Storybook for component documentation
- Chromatic for visual regression testing (optional)

## Design Specifications

### Color Palette

Using shadcn default theme with customizations:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --primary: 142 76% 36%; /* Green for agriculture theme */
  --primary-foreground: 0 0% 100%;
  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 0 0% 100%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 142 76% 36%;
  --radius: 0.5rem;
}
```

### Typography Scale

```css
/* Headings */
h1: text-4xl font-bold (36px)
h2: text-3xl font-semibold (30px)
h3: text-2xl font-semibold (24px)
h4: text-xl font-medium (20px)

/* Body */
body: text-base (16px)
small: text-sm (14px)
caption: text-xs (12px)
```

### Spacing System

Using Tailwind's default spacing scale (4px base unit):

- xs: 0.5rem (8px)
- sm: 1rem (16px)
- md: 1.5rem (24px)
- lg: 2rem (32px)
- xl: 3rem (48px)

### Component Styling Guidelines

#### Cards

- Border: 1px solid border color
- Border radius: 0.5rem
- Shadow: subtle (shadow-sm)
- Padding: p-6 (24px)

#### Buttons

- Primary: Solid background with primary color
- Secondary: Outline with border
- Ghost: Transparent with hover state
- Height: h-10 (40px)
- Padding: px-4 py-2

#### Forms

- Input height: h-10 (40px)
- Label: text-sm font-medium
- Error text: text-sm text-destructive
- Focus ring: ring-2 ring-primary

#### Tables

- Header: bg-muted with font-medium
- Row hover: hover:bg-muted/50
- Border: border-b on rows
- Padding: p-4

### Responsive Breakpoints

```
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

### Animation and Transitions

- Hover transitions: transition-colors duration-200
- Modal animations: fade-in with scale
- Loading spinners: animate-spin
- Skeleton loading: animate-pulse

## Implementation Phases

### Phase 1: Foundation

- Set up error handling utilities
- Create base layout components (AppShell, Sidebar)
- Implement design system tokens
- Add React Hook Form and Zod

### Phase 2: Forms and Validation

- Refactor all forms to use React Hook Form
- Add Zod validation schemas
- Implement field-level error display
- Add loading states to all buttons

### Phase 3: Navigation

- Implement new sidebar navigation
- Simplify route structure
- Add breadcrumbs
- Improve mobile navigation

### Phase 4: Admin Enhancements

- Create AllOrdersTable component
- Add order filtering and search
- Implement OrderDetailDialog
- Add export functionality

### Phase 5: Polish

- Add skeleton loading states
- Improve responsive design
- Add animations and transitions
- Accessibility audit and fixes

## Accessibility Considerations

- **Keyboard Navigation**: All interactive elements accessible via keyboard
- **ARIA Labels**: Proper ARIA labels for screen readers
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG AA compliance (4.5:1 for text)
- **Form Labels**: All inputs have associated labels
- **Error Announcements**: Use aria-live for dynamic error messages
- **Semantic HTML**: Proper heading hierarchy and semantic elements

## Performance Considerations

- **Code Splitting**: Lazy load route components
- **Image Optimization**: Use WebP format, lazy loading
- **Bundle Size**: Monitor and optimize bundle size
- **React Query Caching**: Leverage caching for API calls
- **Debouncing**: Debounce search and filter inputs
- **Virtual Scrolling**: For large lists (if needed)

## Browser Support

- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)
