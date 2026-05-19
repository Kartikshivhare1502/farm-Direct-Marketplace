# Authentication Setup - Complete ✅

## Overview

The FarmDirect frontend uses **React Query (TanStack Query)** for state management instead of traditional Context API. This provides better caching, automatic refetching, and optimistic updates.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Components                          │
│  (Login, Register, Dashboard, etc.)                     │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────┐
│              React Query Hooks                          │
│  useLogin, useRegister, useAuth, useLogout              │
│  (src/hooks/useAuth.ts)                                 │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────┐
│              Auth Service                               │
│  register(), login(), getMe(), logout()                 │
│  (src/services/authService.ts)                          │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
┌─────────────────────────────────────────────────────────┐
│              Axios API Client                           │
│  Interceptors for auth token & error handling           │
│  (src/lib/api.ts)                                       │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ↓
              Backend API
```

## Files Created/Updated

### ✅ Task 9.1: API Client with Axios

- **File**: `src/lib/api.ts`
- **Features**:
  - Axios instance with base URL from environment variable
  - Request interceptor to attach JWT token from localStorage
  - Response interceptor to handle 401 errors and redirect to login
  - Automatic token cleanup on unauthorized access

### ✅ Task 9.2: Auth State Management (React Query)

- **File**: `src/hooks/useAuth.ts`
- **Hooks**:

  - `useLogin()` - Login mutation with automatic token storage
  - `useRegister()` - Registration mutation with automatic token storage
  - `useCurrentUser()` - Query for current user with localStorage cache
  - `useLogout()` - Logout function with cache cleanup
  - `useAuth()` - Combined hook for easy access to auth state

- **File**: `src/context/AuthContext.tsx`
- **Purpose**: Optional context wrapper for components that prefer context over hooks
- **Exports**: `AuthProvider`, `useAuthContext()`

### ✅ Task 9.3: Auth Service

- **File**: `src/services/authService.ts`
- **Functions**:
  - `register(userData)` - POST /auth/register
  - `login(credentials)` - POST /auth/login
  - `getMe()` - GET /auth/me
  - `logout()` - Clear localStorage

## Usage Examples

### Login

```typescript
import { useLogin } from "@/hooks/useAuth";

const LoginPage = () => {
  const login = useLogin();

  const handleSubmit = async (data) => {
    await login.mutateAsync(data);
    // Automatically stores token and user in localStorage
    // Navigate to dashboard
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={login.isPending}>
        {login.isPending ? "Logging in..." : "Login"}
      </button>
    </form>
  );
};
```

### Access Current User

```typescript
import { useAuth } from "@/hooks/useAuth";

const Dashboard = () => {
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p>Role: {user.role}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
};
```

### Protected Routes

```typescript
import { useAuth } from "@/hooks/useAuth";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};
```

## Configuration

### Environment Variables

```env
VITE_API_URL=http://localhost:3000/api
```

### React Query Setup

Already configured in `src/main.tsx`:

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30 * 1000,
    },
  },
});
```

## Token Storage

- **Location**: `localStorage`
- **Keys**:
  - `token` - JWT token
  - `user` - Serialized user object
- **Automatic Cleanup**: On 401 errors or logout

## Error Handling

### API Errors

- 401 Unauthorized → Automatic logout and redirect to `/login`
- Other errors → Propagated to React Query error state

### Usage in Components

```typescript
const login = useLogin();

if (login.isError) {
  console.error(login.error);
  // Display error message to user
}
```

## Type Safety

All API calls are fully typed using TypeScript interfaces from `src/types/index.ts`:

- `User`
- `LoginCredentials`
- `RegisterData`
- `AuthResponse`
- `ApiResponse<T>`

## Next Steps

1. ✅ Auth setup complete
2. ⏭️ Implement authentication pages (Task 10)
3. ⏭️ Create protected routes (Task 11)
4. ⏭️ Build role-based dashboards

## Testing

To test the auth flow:

1. Ensure backend is running on `http://localhost:3000`
2. Start frontend: `pnpm dev`
3. Register a new user
4. Login with credentials
5. Check localStorage for token and user data
6. Verify API calls include Authorization header

## Additional Resources

- See `src/examples/auth-usage.example.tsx` for more usage patterns
- React Query docs: https://tanstack.com/query/latest
- Axios docs: https://axios-http.com/
