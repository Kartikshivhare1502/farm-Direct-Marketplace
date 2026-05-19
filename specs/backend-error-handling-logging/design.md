# Design Document

## Overview

This design implements a comprehensive error handling and logging system for the FarmDirect backend. The solution uses Winston for structured logging and creates a centralized error handling architecture with custom error classes, proper HTTP status codes, and consistent error response formats.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Express Application                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  Request Logging Middleware                  │
│  - Log incoming requests (method, path, user, timestamp)    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      Route Handlers                          │
│  - Controllers throw custom error classes                   │
│  - Errors passed to next(error)                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  Error Handler Middleware                    │
│  - Catch all errors                                         │
│  - Log errors with context                                  │
│  - Transform to consistent response format                  │
│  - Send appropriate HTTP status code                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      Logger Service                          │
│  - Winston-based structured logging                         │
│  - Console transport (development)                          │
│  - File transport with rotation (production)                │
│  - Sensitive data masking                                   │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Logger Service (`src/utils/logger.ts`)

**Purpose:** Centralized logging service using Winston

**Interface:**

```typescript
interface Logger {
  error(message: string, meta?: object): void;
  warn(message: string, meta?: object): void;
  info(message: string, meta?: object): void;
  debug(message: string, meta?: object): void;
  http(message: string, meta?: object): void;
}

function createLogger(): Logger;
function maskSensitiveData(data: any): any;
```

**Configuration:**

- **Development:** Console output with colors, debug level
- **Production:** File output with rotation, info level
- **Log Files:**
  - `logs/error.log` - Error level only
  - `logs/combined.log` - All levels
  - Max size: 10MB per file
  - Max files: 10 (rotation)

**Sensitive Data Masking:**

- Fields to mask: `password`, `token`, `authorization`, `jwt`, `secret`
- Masking pattern: Replace with `***REDACTED***`

### 2. Custom Error Classes (`src/utils/errors.ts`)

**Base Error Class:**

```typescript
class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational = true);
}
```

**Specific Error Classes:**

```typescript
class ValidationError extends AppError {
  errors?: Array<{ field: string; message: string }>;
  constructor(
    message: string,
    errors?: Array<{ field: string; message: string }>
  );
}

class UnauthorizedError extends AppError {
  constructor(message = "Authentication required");
}

class ForbiddenError extends AppError {
  constructor(message = "Insufficient permissions");
}

class NotFoundError extends AppError {
  constructor(resource: string);
}

class ConflictError extends AppError {
  constructor(message: string);
}

class ServiceUnavailableError extends AppError {
  constructor(message = "Service temporarily unavailable");
}
```

### 3. Error Handler Middleware (`src/middlewares/errorHandler.ts`)

**Purpose:** Centralized error handling and response formatting

**Error Processing Flow:**

1. Log error with full context
2. Determine error type and status code
3. Format error response
4. Send response with appropriate status code

**Response Format:**

```typescript
interface ErrorResponse {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>; // For validation errors
  stack?: string; // Development only
}
```

**Error Type Handling:**

- `AppError` → Use statusCode and message
- `mongoose.Error.ValidationError` → 400 with field errors
- `mongoose.Error.CastError` → 400 with "Invalid ID format"
- `MongoServerError` (code 11000) → 409 with duplicate field
- `MulterError` → 400 with file upload error
- `JsonWebTokenError` → 401 with "Invalid token"
- `TokenExpiredError` → 401 with "Token expired"
- Unknown errors → 500 with generic message

### 4. Request Logging Middleware (`src/middlewares/requestLogger.ts`)

**Purpose:** Log all incoming requests and responses

**Logged Information:**

- Request: method, path, query params, user ID (if authenticated), IP address, user agent
- Response: status code, duration (ms)
- Format: `[HTTP] GET /api/products 200 45ms - user:123abc`

**Implementation:**

```typescript
function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  // Log request
  logger.http("Incoming request", {
    method: req.method,
    path: req.path,
    query: req.query,
    userId: req.user?._id,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });

  // Log response on finish
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    logger.http("Request completed", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?._id,
    });
  });

  next();
}
```

### 5. Updated Controllers

**Error Handling Pattern:**

```typescript
export const controllerFunction = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Business logic

    // Throw specific errors
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!hasPermission) {
      throw new ForbiddenError('You do not have permission to perform this action');
    }

    if (!resource) {
      throw new NotFoundError('Product');
    }

    // Success response
    res.status(200).json({
      success: true,
      data: { ... }
    });
  } catch (error) {
    next(error); // Pass to error handler
  }
};
```

## Data Models

No new database models required. This is a pure infrastructure improvement.

## Error Handling

### Authentication Errors

**Scenario:** User provides wrong password

```typescript
// In authController.ts
const isPasswordValid = await user.comparePassword(password);
if (!isPasswordValid) {
  throw new UnauthorizedError("Invalid email or password");
}
```

**Response:**

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Status Code:** 401

### Validation Errors

**Scenario:** Missing required fields

```typescript
if (!name || !email) {
  throw new ValidationError("Validation failed", [
    { field: "name", message: "Name is required" },
    { field: "email", message: "Email is required" },
  ]);
}
```

**Response:**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name is required" },
    { "field": "email", "message": "Email is required" }
  ]
}
```

**Status Code:** 400

### Database Errors

**Scenario:** Duplicate email

```typescript
// Caught by error handler
// MongoServerError with code 11000
```

**Response:**

```json
{
  "success": false,
  "message": "Email already exists"
}
```

**Status Code:** 409

### File Upload Errors

**Scenario:** File too large

```typescript
// Caught by error handler
// MulterError: File too large
```

**Response:**

```json
{
  "success": false,
  "message": "File size exceeds maximum limit of 5 MB"
}
```

**Status Code:** 400

## Testing Strategy

### Unit Tests (Optional)

1. **Logger Tests**

   - Test log level filtering
   - Test sensitive data masking
   - Test file rotation

2. **Error Class Tests**

   - Test each error class creates correct status code
   - Test error message formatting

3. **Error Handler Tests**
   - Test each error type returns correct status code
   - Test error response format
   - Test development vs production responses

### Integration Tests (Optional)

1. **Authentication Error Flow**

   - Test wrong password returns 401
   - Test missing token returns 401
   - Test expired token returns 401

2. **Validation Error Flow**

   - Test missing fields return 400 with field errors
   - Test invalid format returns 400

3. **Authorization Error Flow**
   - Test insufficient permissions return 403

### Manual Testing

1. **Test Authentication Errors**

   ```bash
   # Wrong password
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "test@test.com", "password": "wrongpassword"}'
   # Expected: 401 with "Invalid email or password"
   ```

2. **Test Validation Errors**

   ```bash
   # Missing required fields
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email": "test@test.com"}'
   # Expected: 400 with field-specific errors
   ```

3. **Test Authorization Errors**

   ```bash
   # Trader trying to create product
   curl -X POST http://localhost:3000/api/products \
     -H "Authorization: Bearer <TRADER_TOKEN>" \
     -F "name=Test"
   # Expected: 403 with "Insufficient permissions"
   ```

4. **Check Log Files**

   ```bash
   # View error logs
   tail -f logs/error.log

   # View all logs
   tail -f logs/combined.log
   ```

## Configuration

### Environment Variables

```env
# Logging
LOG_LEVEL=info          # debug, info, warn, error
LOG_DIR=logs            # Directory for log files
```

### Winston Configuration

```typescript
const logLevel =
  process.env.LOG_LEVEL || (config.nodeEnv === "production" ? "info" : "debug");

const logDir = process.env.LOG_DIR || "logs";
```

## Implementation Notes

### Dependencies

Add Winston for logging:

```bash
pnpm add winston winston-daily-rotate-file
pnpm add -D @types/winston
```

### File Structure

```
backend/src/
├── utils/
│   ├── logger.ts          # NEW: Winston logger service
│   └── errors.ts          # UPDATED: Add new error classes
├── middlewares/
│   ├── requestLogger.ts   # NEW: Request logging middleware
│   └── errorHandler.ts    # UPDATED: Enhanced error handling
└── controllers/
    ├── authController.ts  # UPDATED: Use new error classes
    ├── productController.ts # UPDATED: Use new error classes
    ├── orderController.ts # UPDATED: Use new error classes
    └── adminController.ts # UPDATED: Use new error classes
```

### Migration Strategy

1. Install Winston dependencies
2. Create logger service
3. Add new error classes
4. Update error handler middleware
5. Add request logging middleware
6. Update controllers one by one
7. Test each controller after update
8. Create logs directory with proper permissions

## Performance Considerations

- **Async Logging:** Winston handles logging asynchronously to avoid blocking
- **File Rotation:** Prevents log files from growing indefinitely
- **Log Level Filtering:** Production uses info level to reduce log volume
- **Minimal Overhead:** Request logging adds <1ms per request

## Security Considerations

- **Sensitive Data Masking:** Passwords, tokens, and secrets are masked in logs
- **Stack Traces:** Only shown in development environment
- **Error Details:** Generic messages in production to avoid information leakage
- **Log Access:** Log files should have restricted permissions (600)

## Monitoring and Alerting

### Log Analysis

- Use log aggregation tools (e.g., ELK stack, Datadog) to analyze logs
- Set up alerts for high error rates
- Monitor 500 errors for critical issues
- Track authentication failure patterns

### Metrics to Monitor

- Error rate by endpoint
- Error rate by status code
- Response time percentiles
- Authentication failure rate
- Database error rate

## Rollback Plan

If issues occur after deployment:

1. Revert to previous error handler
2. Remove request logging middleware
3. Controllers will still work with old error handling
4. No database changes required
