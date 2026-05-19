# Implementation Plan

- [x] 1. Install dependencies and setup logging infrastructure

  - Install winston and winston-daily-rotate-file packages
  - Create logs directory structure
  - _Requirements: 1.1, 1.5, 1.6_

- [x] 2. Create logger service

  - [x] 2.1 Implement Winston logger configuration

    - Create logger service with console and file transports
    - Configure log levels based on environment (debug for dev, info for prod)
    - Set up file rotation with max size 10MB and max 10 files
    - _Requirements: 1.1, 1.5, 1.6_

  - [x] 2.2 Implement sensitive data masking function
    - Create function to recursively mask sensitive fields (password, token, authorization, jwt, secret)
    - Apply masking to all log output
    - _Requirements: 1.7_

- [x] 3. Update error classes

  - [x] 3.1 Add new error classes to utils/errors.ts

    - Add ConflictError class (409 status code)
    - Add ServiceUnavailableError class (503 status code)
    - Update ValidationError to support field-specific errors array
    - _Requirements: 2.1, 3.5, 5.1_

  - [x] 3.2 Remove duplicate error class definitions from controllers
    - Remove ValidationError from authController.ts
    - Remove NotFoundError from productController.ts
    - Import all error classes from utils/errors.ts
    - _Requirements: 2.1_

- [x] 4. Enhance error handler middleware

  - [x] 4.1 Integrate logger into error handler

    - Replace console.error with logger.error
    - Log errors with full context (method, path, user, stack trace)
    - _Requirements: 1.4, 8.1_

  - [x] 4.2 Add handling for new error types

    - Add ConflictError handling
    - Add ServiceUnavailableError handling
    - Improve ValidationError handling to include field errors
    - Add database connection error handling (503)
    - Add query timeout error handling (504)
    - _Requirements: 2.1, 3.5, 5.1, 5.4, 5.5_

  - [x] 4.3 Ensure consistent error response format
    - Standardize all error responses to include success: false and message
    - Include errors array for validation errors
    - Include stack trace only in development
    - _Requirements: 2.1, 2.6, 2.7_

- [x] 5. Create request logging middleware

  - [x] 5.1 Implement request logger middleware
    - Log incoming requests with method, path, query, userId, IP, user agent
    - Log response completion with status code and duration
    - Add middleware to app.ts before routes
    - _Requirements: 1.2, 1.3_

- [x] 6. Update authentication controller

  - [x] 6.1 Fix login error handling

    - Use UnauthorizedError for invalid email (instead of ValidationError)
    - Use UnauthorizedError for invalid password (instead of ValidationError)
    - Ensure both return 401 status code with "Invalid email or password"
    - _Requirements: 3.1, 4.1, 4.2_

  - [x] 6.2 Update register error handling

    - Use ConflictError for duplicate email (instead of ValidationError)
    - Use ValidationError with field errors for validation failures
    - _Requirements: 3.5, 6.1_

  - [x] 6.3 Update getMe error handling
    - Use UnauthorizedError for missing user (instead of ValidationError)
    - _Requirements: 4.3_

- [x] 7. Update product controller

  - [x] 7.1 Update createProduct error handling

    - Use UnauthorizedError for unauthenticated user
    - Use ValidationError with field errors for missing/invalid fields
    - Handle file upload errors properly
    - _Requirements: 4.3, 6.1, 7.1, 7.2, 7.3, 7.4_

  - [x] 7.2 Update getProductById error handling

    - Use NotFoundError for non-existent product
    - Handle invalid ObjectId with proper 400 error
    - _Requirements: 3.4, 5.3_

  - [x] 7.3 Update updateProduct error handling
    - Use UnauthorizedError for unauthenticated user
    - Use ForbiddenError for non-owner trying to update
    - Use NotFoundError for non-existent product
    - Use ValidationError for invalid updates
    - _Requirements: 3.2, 3.4, 4.3, 6.1_

- [x] 8. Update order controller

  - [x] 8.1 Update createOrder error handling

    - Use UnauthorizedError for unauthenticated user
    - Use NotFoundError for non-existent product
    - Use ValidationError for insufficient quantity
    - Use ValidationError for non-approved product
    - _Requirements: 3.4, 4.3, 6.1_

  - [x] 8.2 Update order retrieval error handling
    - Use UnauthorizedError for unauthenticated user
    - Handle database errors properly
    - _Requirements: 4.3_

- [x] 9. Update admin controller

  - [x] 9.1 Update approveProduct error handling

    - Use NotFoundError for non-existent product
    - Handle database errors properly
    - _Requirements: 3.4_

  - [x] 9.2 Update toggleUserStatus error handling

    - Use NotFoundError for non-existent user
    - Handle database errors properly
    - _Requirements: 3.4_

  - [x] 9.3 Update getAnalytics error handling
    - Handle database connection failures with ServiceUnavailableError
    - Handle query timeouts properly
    - _Requirements: 5.4, 5.5_

- [x] 10. Update authentication middleware

  - [x] 10.1 Improve JWT error handling in auth middleware
    - Use UnauthorizedError with "Authentication required" for missing token
    - Use UnauthorizedError with "Invalid token" for JsonWebTokenError
    - Use UnauthorizedError with "Token expired" for TokenExpiredError
    - _Requirements: 4.3, 4.4, 4.5_

- [x] 11. Update role guard middleware

  - [x] 11.1 Improve authorization error handling
    - Use ForbiddenError with clear message about required role
    - Use UnauthorizedError for missing user
    - _Requirements: 3.2, 4.6_

- [x] 12. Add environment configuration

  - [x] 12.1 Update .env.example with logging variables

    - Add LOG_LEVEL variable (default: info)
    - Add LOG_DIR variable (default: logs)
    - _Requirements: 1.1_

  - [x] 12.2 Update config.ts to include logging config
    - Add logLevel configuration
    - Add logDir configuration
    - _Requirements: 1.1_

- [x] 13. Update app.ts

  - [x] 13.1 Add request logging middleware

    - Import and use requestLogger middleware before routes
    - Ensure it runs after body parsing middleware
    - _Requirements: 1.2, 1.3_

  - [x] 13.2 Add startup logging
    - Log application startup with environment and port
    - Log when server is ready to accept connections
    - _Requirements: 1.1_

- [x] 14. Update database connection

  - [x] 14.1 Add error logging to database connection
    - Log successful connection with logger.info
    - Log connection errors with logger.error
    - Throw ServiceUnavailableError on connection failure
    - _Requirements: 5.4, 8.3_

- [x] 15. Documentation and testing

  - [x] 15.1 Update API documentation

    - Document error response formats in README
    - Document all possible error status codes per endpoint
    - Add examples of error responses
    - _Requirements: 2.1_

  - [x] 15.2 Create error handling test script
    - Create test script to verify all error scenarios
    - Test authentication errors (wrong password, missing token, etc.)
    - Test validation errors
    - Test authorization errors
    - Test not found errors
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2_
