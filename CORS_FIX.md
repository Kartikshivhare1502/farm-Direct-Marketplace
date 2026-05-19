# CORS Configuration Fix

## Issue

The frontend (running on `http://localhost:5173`) was unable to make API requests to the backend (running on `http://localhost:3000`) due to CORS (Cross-Origin Resource Sharing) policy blocking the requests.

**Error Message:**

```
Access to XMLHttpRequest at 'http://localhost:3000/api/auth/login' from origin 'http://localhost:5173'
has been blocked by CORS policy: Response to preflight request doesn't pass access control check:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## Solution

Added CORS middleware to the backend Express application to allow requests from the frontend origin.

### Changes Made

#### 1. Backend CORS Configuration (`backend/src/app.ts`)

```typescript
import cors from "cors";

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
```

**Configuration Details:**

- `origin`: Specifies which origins are allowed to access the API
  - Uses `FRONTEND_URL` environment variable if set
  - Falls back to `http://localhost:5173` for local development
- `credentials: true`: Allows cookies and authentication headers to be sent with requests

#### 2. Environment Variable (`backend/.env.example`)

Added `FRONTEND_URL` to the backend environment configuration:

```env
FRONTEND_URL=http://localhost:5173
```

#### 3. TypeScript Types

Installed `@types/cors` package for TypeScript support:

```bash
pnpm add -D @types/cors
```

## Testing

After applying these changes:

1. Restart the backend server
2. The frontend should now be able to make API requests successfully
3. Authentication, product fetching, and all other API calls will work

## Production Deployment

When deploying to production:

1. Set `FRONTEND_URL` environment variable to your production frontend URL
   - Example: `FRONTEND_URL=https://farmdirect.com`
2. Ensure the backend is configured to accept requests from the production domain
3. Consider using more restrictive CORS settings for production:
   ```typescript
   app.use(
     cors({
       origin: [process.env.FRONTEND_URL, "https://www.farmdirect.com"],
       credentials: true,
       methods: ["GET", "POST", "PUT", "DELETE"],
       allowedHeaders: ["Content-Type", "Authorization"],
     })
   );
   ```

## Security Considerations

- **Development**: Current configuration allows all requests from `localhost:5173`
- **Production**: Always specify exact origins, never use `*` (wildcard) in production
- **Credentials**: Only enable `credentials: true` if you need to send cookies/auth headers
- **Methods**: Restrict allowed HTTP methods to only what your API needs
- **Headers**: Limit allowed headers to prevent potential security issues

## Related Files

- `backend/src/app.ts` - CORS middleware configuration
- `backend/.env.example` - Environment variable documentation
- `ENVIRONMENT_SETUP.md` - Complete environment setup guide
