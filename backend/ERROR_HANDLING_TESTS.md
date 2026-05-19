# Error Handling Test Suite

This document describes the error handling test script and how to use it to verify that all error scenarios are properly handled.

## Overview

The `test-error-handling.sh` script is a comprehensive test suite that verifies all error handling scenarios in the FarmDirect API. It tests authentication errors, validation errors, authorization errors, not found errors, and conflict errors.

## Prerequisites

- Backend server must be running (`pnpm dev`)
- MongoDB must be connected
- `curl` command-line tool must be available

## Running the Tests

### Basic Usage

```bash
cd backend
./test-error-handling.sh
```

### Custom API URL

If your server is running on a different port or host:

```bash
API_URL=http://localhost:5000 ./test-error-handling.sh
```

## Test Categories

### 1. Authentication Error Tests

Tests proper handling of authentication failures:

- **Test 1**: Login with non-existent email → 401
- **Test 2**: Login with wrong password → 401
- **Test 3**: Access protected route without token → 401
- **Test 4**: Access protected route with invalid token → 401

**Requirements Tested**: 3.1, 4.1, 4.2, 4.3, 4.4, 4.5

### 2. Validation Error Tests

Tests proper handling of invalid input:

- **Test 5**: Register with missing required fields → 400
- **Test 6**: Register with invalid email format → 400
- **Test 7**: Create product with missing fields → 400

**Requirements Tested**: 6.1, 6.2, 6.3, 6.4

### 3. Authorization Error Tests

Tests proper handling of insufficient permissions:

- **Test 8**: Trader trying to create product → 403
- **Test 9**: Farmer trying to place order → 403

**Requirements Tested**: 3.2, 4.6

### 4. Not Found Error Tests

Tests proper handling of non-existent resources:

- **Test 10**: Get non-existent product → 404
- **Test 11**: Get product with invalid ID format → 400
- **Test 12**: Update non-existent product → 404

**Requirements Tested**: 3.3, 3.4, 5.3

### 5. Conflict Error Tests

Tests proper handling of duplicate resources:

- **Test 13**: Register with duplicate email → 409

**Requirements Tested**: 3.5, 5.1

### 6. Product-Specific Error Tests

Tests product and order-specific error scenarios:

- **Test 14**: Non-owner trying to update product → 403
- **Test 15**: Create order for non-approved product → 400
- **Test 16**: Create order with insufficient quantity → 400

**Requirements Tested**: 3.2, 3.4, 6.1

## Understanding Test Output

### Successful Test

```
✓ PASS - Login with non-existent email returns 401 (Status: 401)
```

### Failed Test

```
✗ FAIL - Login with non-existent email returns 401
  Expected: 401, Got: 500
  Response: {"success":false,"message":"Internal server error"}
```

### Test Summary

At the end of the test run, you'll see a summary:

```
========================================
Test Summary
========================================
Total Tests: 16
Passed: 16
Failed: 0

✓ All tests passed!
```

## Exit Codes

- `0` - All tests passed
- `1` - One or more tests failed

This makes it easy to integrate into CI/CD pipelines:

```bash
./test-error-handling.sh && echo "Deploy to production" || echo "Fix errors first"
```

## Manual Testing

If you prefer to test individual scenarios manually, here are some example curl commands:

### Test Authentication Error

```bash
# Wrong password
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"wrongpassword"}'

# Expected: 401 with "Invalid email or password"
```

### Test Validation Error

```bash
# Missing required fields
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com"}'

# Expected: 400 with field-specific errors
```

### Test Authorization Error

```bash
# Trader trying to create product (get trader token first)
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <TRADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","description":"Test","category":"Test","price":100,"priceUnit":"per kg","quantity":10}'

# Expected: 403 with "Insufficient permissions"
```

### Test Not Found Error

```bash
# Non-existent product
curl http://localhost:3000/api/products/507f1f77bcf86cd799439011

# Expected: 404 with "Product not found"
```

### Test Conflict Error

```bash
# Register with duplicate email (after registering once)
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Test User",
    "email":"existing@test.com",
    "password":"password123",
    "role":"FARMER",
    "phone":"1234567890",
    "address":{"state":"Test","district":"Test","pin":"123456"}
  }'

# Expected: 409 with "Email already exists"
```

## Troubleshooting

### Server Not Running

```
Error: Server is not running at http://localhost:3000
Please start the server with: pnpm dev
```

**Solution**: Start the backend server:

```bash
cd backend
pnpm dev
```

### MongoDB Not Connected

If tests fail with database errors, ensure MongoDB is running:

```bash
# Check MongoDB status
mongosh --eval "db.adminCommand('ping')"

# Or check your MongoDB Atlas connection
```

### Permission Denied

```
bash: ./test-error-handling.sh: Permission denied
```

**Solution**: Make the script executable:

```bash
chmod +x test-error-handling.sh
```

## Continuous Integration

To integrate this test suite into your CI/CD pipeline:

```yaml
# Example GitHub Actions workflow
- name: Run Error Handling Tests
  run: |
    cd backend
    pnpm dev &
    sleep 5  # Wait for server to start
    ./test-error-handling.sh
```

## Adding New Tests

To add new error handling tests:

1. Add a new test section in the script
2. Use the `make_request` helper function
3. Use the `print_test` helper to verify status codes
4. Update this documentation with the new test

Example:

```bash
# Test XX: Your new test
echo "Test XX: Description of test"
RESPONSE=$(make_request "METHOD" "/endpoint" '{"data":"value"}' "$TOKEN")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Test description" EXPECTED_STATUS "$STATUS" "$BODY"
echo ""
```

## Related Documentation

- [API Documentation](./README.md#error-handling) - Complete error handling documentation
- [Requirements](../.kiro/specs/backend-error-handling-logging/requirements.md) - Error handling requirements
- [Design](../.kiro/specs/backend-error-handling-logging/design.md) - Error handling design document
