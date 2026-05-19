# Implementation Plan

- [x] 1. Fix type-only imports in React components

  - Update `AppShell.tsx` to use `import type { ReactNode }` instead of `import { ReactNode }`
  - Update `LoadingButton.tsx` to use `import type { ReactNode }` instead of `import { ReactNode }`
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Update Zod validation schemas to v4 API syntax

  - Migrate `loginSchema` email validation to use object parameter: `.email({ message: "..." })`
  - Migrate `registerSchema` email validation to use object parameter
  - Update `registerSchema` role enum to use `message` instead of `required_error`
  - Update `productSchema` price coercion to use `.message()` method instead of inline error object
  - Update `productSchema` priceUnit enum to use `message` instead of `required_error`
  - Update `productSchema` quantity coercion to use `.message()` method instead of inline error object
  - Update `orderSchema` quantity coercion to use `.message()` method instead of inline error object
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 3. Verify build success and type compatibility

  - Run `pnpm build` in frontend directory to confirm zero TypeScript errors
  - Verify that `ProductFormData` type correctly infers `price` and `quantity` as `number` (not `unknown`)
  - Confirm that zodResolver types are compatible with React Hook Form
  - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3_

- [ ]\* 4. Manual functional testing of forms
  - Start development server and navigate to Add Product page
  - Test form validation by submitting empty form to verify error messages display
  - Test form validation by entering invalid data (negative numbers, etc.)
  - Test successful form submission with valid data
  - Test login and registration forms to ensure validation still works
  - _Requirements: 2.4, 4.4_
