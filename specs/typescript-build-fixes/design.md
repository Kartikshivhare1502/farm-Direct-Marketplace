# Design Document

## Overview

This design addresses TypeScript build failures in the frontend application caused by strict compiler settings and outdated Zod API usage. The solution involves updating type imports to comply with `verbatimModuleSyntax`, migrating Zod schemas to the v4 API, and ensuring type compatibility between React Hook Form and Zod resolvers.

The project uses Zod v4.1.11, which has breaking changes from v3, particularly around error message configuration and enum definitions. The TypeScript configuration enforces `verbatimModuleSyntax`, requiring explicit `type` keywords for type-only imports.

## Architecture

### Affected Components

1. **Type Import Layer**

   - `AppShell.tsx` - Uses `ReactNode` type
   - `LoadingButton.tsx` - Uses `ReactNode` type

2. **Validation Layer**

   - `validationSchemas.ts` - Contains all Zod schemas with v3 syntax

3. **Form Layer**
   - `AddProduct.tsx` - Uses zodResolver with productSchema

### Dependencies

- **Zod v4.1.11**: Validation library with new API
- **React Hook Form v7.64.0**: Form state management
- **@hookform/resolvers v5.2.2**: Zod integration for React Hook Form
- **TypeScript 5.9.3**: With strict settings including `verbatimModuleSyntax`

## Components and Interfaces

### 1. Type Import Updates

**Problem**: TypeScript's `verbatimModuleSyntax` requires type-only imports to be explicitly marked.

**Solution**: Use `import type` syntax for React types.

```typescript
// Before
import { ReactNode } from "react";

// After
import type { ReactNode } from "react";
```

**Files to Update**:

- `frontend/src/components/AppShell.tsx`
- `frontend/src/components/LoadingButton.tsx`

### 2. Zod Schema Migration

**Problem**: Zod v4 changed the API for error messages and enum configuration.

**Solution**: Update schemas to use Zod v4 syntax.

#### Enum Schemas

```typescript
// Before (v3 syntax)
z.enum(["FARMER", "TRADER"], {
  required_error: "Please select a role",
});

// After (v4 syntax)
z.enum(["FARMER", "TRADER"], {
  message: "Please select a role",
});
```

#### Number Schemas with Error Messages

```typescript
// Before (v3 syntax)
z.coerce.number({ invalid_type_error: "Price must be a number" });

// After (v4 syntax)
z.coerce.number().message("Price must be a number");
```

#### Email Validation

```typescript
// Before (deprecated)
z.string().email("Invalid email address");

// After (current)
z.string().email({ message: "Invalid email address" });
```

**Schemas to Update**:

- `loginSchema` - email validation
- `registerSchema` - email, role enum
- `productSchema` - price/quantity numbers, priceUnit enum
- `orderSchema` - quantity number

### 3. Form Type Resolution

**Problem**: Type inference from Zod schemas with `.coerce` creates `unknown` types that don't match form expectations.

**Solution**: The Zod v4 migration will resolve this automatically. The `.coerce.number()` properly infers `number` type in v4 when used with the correct syntax.

**Verification**: After updating schemas, the `ProductFormData` type should correctly infer:

```typescript
{
  name: string;
  description: string;
  category: string;
  price: number; // Not unknown
  priceUnit: "per kg" | "per quintal" | "per nos";
  quantity: number; // Not unknown
}
```

## Data Models

No data model changes required. This is purely a TypeScript/validation layer fix.

## Error Handling

### Build-Time Errors

All TypeScript compilation errors will be resolved:

- TS1484: Type import errors
- TS2769: Zod enum overload errors
- TS2353: Invalid Zod parameter errors
- TS2322: Type assignment errors in forms
- TS2345: Function parameter type errors

### Runtime Behavior

Validation error messages must remain functional:

- Form validation should still show custom error messages
- API error handling should continue to work
- User experience should be unchanged

### Testing Strategy

Manual testing approach:

1. Run `pnpm build` to verify zero TypeScript errors
2. Run `pnpm dev` to ensure development server starts
3. Test form validation in browser:
   - Submit empty forms to see required field errors
   - Enter invalid data to see validation messages
   - Submit valid data to ensure forms work correctly

## Implementation Notes

### Zod v4 API Changes

Key differences from v3 to v4:

- `required_error` → `message` for enums
- `invalid_type_error` → `.message()` method for type coercion
- `email()` now requires object parameter: `email({ message: "..." })`

### TypeScript Configuration

The `verbatimModuleSyntax` setting is enabled in `tsconfig.json`, which:

- Requires explicit `type` keyword for type-only imports
- Improves build performance by clarifying import intent
- Prevents runtime imports of types

### Backward Compatibility

These changes are internal to the frontend codebase and do not affect:

- API contracts
- Database schemas
- User-facing functionality
- Other parts of the application

## Testing Strategy

### Build Verification

1. Run TypeScript compilation: `tsc -b`
2. Run full build: `pnpm build`
3. Verify exit code is 0
4. Verify `dist` directory is created

### Functional Testing

1. Start development server: `pnpm dev`
2. Navigate to Add Product page
3. Test form validation:
   - Leave fields empty and submit
   - Enter invalid numbers
   - Enter valid data and submit
4. Verify error messages display correctly
5. Verify successful form submission works

### Regression Testing

1. Test login form validation
2. Test registration form validation
3. Test order form validation
4. Ensure all forms continue to work as expected
