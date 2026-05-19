# Express Routing Best Practices

## Route Order Matters!

In Express, routes are matched in the order they are defined. This is especially important when you have both specific routes and parameterized routes.

### ❌ Wrong Order (Bug)

```javascript
router.get("/:id", getProductById); // This matches EVERYTHING
router.get("/my-products", getMyProducts); // This will NEVER be reached!
```

**Problem**: `/my-products` will be matched by `/:id` with `id="my-products"`

### ✅ Correct Order

```javascript
router.get("/my-products", getMyProducts); // Specific route first
router.get("/:id", getProductById); // Generic route last
```

**Solution**: Always define specific routes BEFORE parameterized routes.

## General Rule

**Order routes from most specific to least specific:**

1. Exact paths (`/my-products`, `/pending`, `/analytics`)
2. Paths with multiple segments (`/products/pending`)
3. Parameterized paths (`/:id`, `/:userId/orders`)
4. Wildcard paths (`/*`)

## Examples

### ✅ Good Route Order

```javascript
// Specific routes first
router.get("/products/my-products", getMyProducts);
router.get("/products/featured", getFeatured);
router.get("/products/search", searchProducts);

// Parameterized routes last
router.get("/products/:id", getProductById);
router.get("/products/:id/reviews", getProductReviews);
```

### ❌ Bad Route Order

```javascript
// Generic route first - will match everything!
router.get("/products/:id", getProductById);

// These will never be reached
router.get("/products/my-products", getMyProducts);
router.get("/products/featured", getFeatured);
```

## Our Product Routes (Correct Order)

```javascript
router.get("/", getProducts); // GET /api/products
router.get("/my-products", getMyProducts); // GET /api/products/my-products (specific)
router.get("/:id", getProductById); // GET /api/products/:id (generic)
router.post("/", createProduct); // POST /api/products
router.put("/:id", updateProduct); // PUT /api/products/:id
```

## Debugging Route Issues

### Check Route Matching

```javascript
// Add logging middleware to see which route is matched
router.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

### Test with cURL

```bash
# This should hit /my-products route
curl http://localhost:3000/api/products/my-products

# This should hit /:id route
curl http://localhost:3000/api/products/507f1f77bcf86cd799439011
```

## Common Patterns

### Admin Routes

```javascript
// Specific admin routes first
router.get("/admin/products/pending", getPending);
router.get("/admin/products/approved", getApproved);
router.get("/admin/users/active", getActiveUsers);

// Generic admin routes last
router.get("/admin/products/:id", getProduct);
router.get("/admin/users/:id", getUser);
```

### Nested Resources

```javascript
// Specific nested routes
router.get("/users/:userId/orders/recent", getRecentOrders);
router.get("/users/:userId/orders/pending", getPendingOrders);

// Generic nested routes
router.get("/users/:userId/orders/:orderId", getOrder);
```

## Key Takeaways

1. **Specific before generic** - Always define specific routes before parameterized ones
2. **Test route order** - If a route isn't working, check if it's being matched by another route
3. **Use descriptive names** - Avoid generic names like `/list` or `/get` that might conflict
4. **Group related routes** - Keep routes organized by resource and specificity
5. **Document route order** - Add comments explaining why routes are in a specific order

## Fixed in This Project

**Issue**: `/api/products/my-products` was returning "Invalid \_id: my-products"

**Cause**: Route order was:

```javascript
router.get("/:id", getProductById); // Matched first
router.get("/my-products", getMyProducts); // Never reached
```

**Fix**: Reordered routes:

```javascript
router.get("/my-products", getMyProducts); // Now matches first
router.get("/:id", getProductById); // Only matches actual IDs
```

**Result**: ✅ Both routes now work correctly!
