#!/bin/bash

# FarmDirect API Error Handling Test Script
# This script tests all error scenarios to verify proper error handling

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
API_URL="${API_URL:-http://localhost:3000}"
PASSED=0
FAILED=0

# Helper function to print test results
print_test() {
    local test_name="$1"
    local expected_status="$2"
    local actual_status="$3"
    local response="$4"
    
    if [ "$expected_status" -eq "$actual_status" ]; then
        echo -e "${GREEN}✓ PASS${NC} - $test_name (Status: $actual_status)"
        ((PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC} - $test_name"
        echo -e "  Expected: $expected_status, Got: $actual_status"
        echo -e "  Response: $response"
        ((FAILED++))
    fi
}

# Helper function to make API request
make_request() {
    local method="$1"
    local endpoint="$2"
    local data="$3"
    local token="$4"
    local content_type="${5:-application/json}"
    
    if [ -n "$token" ]; then
        if [ "$content_type" = "multipart/form-data" ]; then
            curl -s -w "\n%{http_code}" -X "$method" "$API_URL$endpoint" \
                -H "Authorization: Bearer $token" \
                $data
        else
            curl -s -w "\n%{http_code}" -X "$method" "$API_URL$endpoint" \
                -H "Content-Type: $content_type" \
                -H "Authorization: Bearer $token" \
                -d "$data"
        fi
    else
        if [ "$content_type" = "multipart/form-data" ]; then
            curl -s -w "\n%{http_code}" -X "$method" "$API_URL$endpoint" \
                $data
        else
            curl -s -w "\n%{http_code}" -X "$method" "$API_URL$endpoint" \
                -H "Content-Type: $content_type" \
                -d "$data"
        fi
    fi
}

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}FarmDirect API Error Handling Tests${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Check if server is running
echo -e "${YELLOW}Checking if server is running...${NC}"
SERVER_CHECK=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/api/health" || echo "000")
if [ "$SERVER_CHECK" = "000" ]; then
    echo -e "${RED}Error: Server is not running at $API_URL${NC}"
    echo -e "Please start the server with: ${YELLOW}pnpm dev${NC}"
    exit 1
fi
echo -e "${GREEN}Server is running${NC}\n"

# ============================================
# AUTHENTICATION ERROR TESTS
# ============================================
echo -e "${BLUE}=== Authentication Error Tests ===${NC}\n"

# Test 1: Login with non-existent email
echo "Test 1: Login with non-existent email"
RESPONSE=$(make_request "POST" "/api/auth/login" '{"email":"nonexistent@test.com","password":"password123"}')
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Non-existent email returns 401" 401 "$STATUS" "$BODY"
echo ""

# Test 2: Login with wrong password
echo "Test 2: Login with wrong password"
# First register a test user
REGISTER_RESPONSE=$(make_request "POST" "/api/auth/register" '{
    "name":"Test User",
    "email":"testuser@test.com",
    "password":"correctpassword",
    "role":"FARMER",
    "phone":"1234567890",
    "address":{"state":"Test","district":"Test","pin":"123456"}
}')
# Try login with wrong password
RESPONSE=$(make_request "POST" "/api/auth/login" '{"email":"testuser@test.com","password":"wrongpassword"}')
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Wrong password returns 401" 401 "$STATUS" "$BODY"
echo ""

# Test 3: Access protected route without token
echo "Test 3: Access protected route without token"
RESPONSE=$(make_request "GET" "/api/auth/me" "")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Missing token returns 401" 401 "$STATUS" "$BODY"
echo ""

# Test 4: Access protected route with invalid token
echo "Test 4: Access protected route with invalid token"
RESPONSE=$(make_request "GET" "/api/auth/me" "" "invalid.token.here")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Invalid token returns 401" 401 "$STATUS" "$BODY"
echo ""

# Get valid token for subsequent tests
echo -e "${YELLOW}Setting up test users...${NC}"
FARMER_LOGIN=$(make_request "POST" "/api/auth/login" '{"email":"testuser@test.com","password":"correctpassword"}')
FARMER_TOKEN=$(echo "$FARMER_LOGIN" | head -n-1 | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# Register trader
TRADER_REGISTER=$(make_request "POST" "/api/auth/register" '{
    "name":"Test Trader",
    "email":"testtrader@test.com",
    "password":"traderpass",
    "role":"TRADER",
    "phone":"9876543210",
    "address":{"state":"Test","district":"Test","pin":"123456"}
}')
TRADER_LOGIN=$(make_request "POST" "/api/auth/login" '{"email":"testtrader@test.com","password":"traderpass"}')
TRADER_TOKEN=$(echo "$TRADER_LOGIN" | head -n-1 | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo ""

# ============================================
# VALIDATION ERROR TESTS
# ============================================
echo -e "${BLUE}=== Validation Error Tests ===${NC}\n"

# Test 5: Register with missing required fields
echo "Test 5: Register with missing required fields"
RESPONSE=$(make_request "POST" "/api/auth/register" '{"email":"incomplete@test.com"}')
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Missing required fields returns 400" 400 "$STATUS" "$BODY"
echo ""

# Test 6: Register with invalid email format
echo "Test 6: Register with invalid email format"
RESPONSE=$(make_request "POST" "/api/auth/register" '{
    "name":"Test",
    "email":"notanemail",
    "password":"pass123",
    "role":"FARMER",
    "phone":"1234567890",
    "address":{"state":"Test","district":"Test","pin":"123456"}
}')
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Invalid email format returns 400" 400 "$STATUS" "$BODY"
echo ""

# Test 7: Create product with missing fields
echo "Test 7: Create product with missing fields"
RESPONSE=$(make_request "POST" "/api/products" '{"name":"Incomplete Product"}' "$FARMER_TOKEN")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Missing product fields returns 400" 400 "$STATUS" "$BODY"
echo ""

# ============================================
# AUTHORIZATION ERROR TESTS
# ============================================
echo -e "${BLUE}=== Authorization Error Tests ===${NC}\n"

# Test 8: Trader trying to create product
echo "Test 8: Trader trying to create product (should fail)"
RESPONSE=$(make_request "POST" "/api/products" '{
    "name":"Test Product",
    "description":"Test",
    "category":"Test",
    "price":100,
    "priceUnit":"per kg",
    "quantity":10
}' "$TRADER_TOKEN")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Trader creating product returns 403" 403 "$STATUS" "$BODY"
echo ""

# Test 9: Farmer trying to place order
echo "Test 9: Farmer trying to place order (should fail)"
RESPONSE=$(make_request "POST" "/api/orders" '{
    "productId":"507f1f77bcf86cd799439011",
    "quantity":5
}' "$FARMER_TOKEN")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Farmer placing order returns 403" 403 "$STATUS" "$BODY"
echo ""

# ============================================
# NOT FOUND ERROR TESTS
# ============================================
echo -e "${BLUE}=== Not Found Error Tests ===${NC}\n"

# Test 10: Get non-existent product
echo "Test 10: Get non-existent product"
RESPONSE=$(make_request "GET" "/api/products/507f1f77bcf86cd799439011" "")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Non-existent product returns 404" 404 "$STATUS" "$BODY"
echo ""

# Test 11: Get product with invalid ID format
echo "Test 11: Get product with invalid ID format"
RESPONSE=$(make_request "GET" "/api/products/invalid-id" "")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Invalid product ID returns 400" 400 "$STATUS" "$BODY"
echo ""

# Test 12: Update non-existent product
echo "Test 12: Update non-existent product"
RESPONSE=$(make_request "PUT" "/api/products/507f1f77bcf86cd799439011" '{
    "name":"Updated Product"
}' "$FARMER_TOKEN")
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Update non-existent product returns 404" 404 "$STATUS" "$BODY"
echo ""

# ============================================
# CONFLICT ERROR TESTS
# ============================================
echo -e "${BLUE}=== Conflict Error Tests ===${NC}\n"

# Test 13: Register with duplicate email
echo "Test 13: Register with duplicate email"
RESPONSE=$(make_request "POST" "/api/auth/register" '{
    "name":"Duplicate User",
    "email":"testuser@test.com",
    "password":"password123",
    "role":"FARMER",
    "phone":"1234567890",
    "address":{"state":"Test","district":"Test","pin":"123456"}
}')
STATUS=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)
print_test "Duplicate email returns 409" 409 "$STATUS" "$BODY"
echo ""

# ============================================
# PRODUCT-SPECIFIC ERROR TESTS
# ============================================
echo -e "${BLUE}=== Product-Specific Error Tests ===${NC}\n"

# Create a test product for subsequent tests
echo -e "${YELLOW}Creating test product...${NC}"
CREATE_PRODUCT=$(make_request "POST" "/api/products" '{
    "name":"Test Product",
    "description":"Test Description",
    "category":"Vegetables",
    "price":50,
    "priceUnit":"per kg",
    "quantity":100
}' "$FARMER_TOKEN")
PRODUCT_ID=$(echo "$CREATE_PRODUCT" | head -n-1 | grep -o '"_id":"[^"]*' | cut -d'"' -f4)
echo ""

# Test 14: Trader trying to update farmer's product
echo "Test 14: Trader trying to update farmer's product"
if [ -n "$PRODUCT_ID" ]; then
    RESPONSE=$(make_request "PUT" "/api/products/$PRODUCT_ID" '{
        "name":"Hacked Product"
    }' "$TRADER_TOKEN")
    STATUS=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | head -n-1)
    print_test "Non-owner updating product returns 403" 403 "$STATUS" "$BODY"
else
    echo -e "${YELLOW}⊘ SKIP${NC} - Could not create test product"
    ((FAILED++))
fi
echo ""

# Test 15: Create order for non-approved product
echo "Test 15: Create order for non-approved product"
if [ -n "$PRODUCT_ID" ]; then
    RESPONSE=$(make_request "POST" "/api/orders" "{
        \"productId\":\"$PRODUCT_ID\",
        \"quantity\":5
    }" "$TRADER_TOKEN")
    STATUS=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | head -n-1)
    print_test "Order for non-approved product returns 400" 400 "$STATUS" "$BODY"
else
    echo -e "${YELLOW}⊘ SKIP${NC} - Could not create test product"
    ((FAILED++))
fi
echo ""

# Test 16: Create order with insufficient quantity
echo "Test 16: Create order with insufficient quantity"
if [ -n "$PRODUCT_ID" ]; then
    RESPONSE=$(make_request "POST" "/api/orders" "{
        \"productId\":\"$PRODUCT_ID\",
        \"quantity\":1000
    }" "$TRADER_TOKEN")
    STATUS=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | head -n-1)
    print_test "Order with insufficient quantity returns 400" 400 "$STATUS" "$BODY"
else
    echo -e "${YELLOW}⊘ SKIP${NC} - Could not create test product"
    ((FAILED++))
fi
echo ""

# ============================================
# SUMMARY
# ============================================
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Test Summary${NC}"
echo -e "${BLUE}========================================${NC}"
TOTAL=$((PASSED + FAILED))
echo -e "Total Tests: $TOTAL"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi
