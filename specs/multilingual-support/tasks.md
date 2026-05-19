# Implementation Plan

- [x] 1. Create translation infrastructure

  - Create centralized translation file with Hindi and English strings for all UI elements
  - Implement type-safe translation key system using TypeScript
  - Organize translations by feature area (common, navigation, auth, farmer, trader, admin, orders, products, errors)
  - _Requirements: 2.1, 2.2, 4.1, 4.2, 4.3_

- [x] 2. Implement language context and provider

  - Create LanguageContext with language state management
  - Implement translation function (t) with nested key support and fallback mechanism
  - Add localStorage persistence for language preference with Hindi as default
  - Create useLanguage and useTranslation custom hooks
  - _Requirements: 1.1, 1.4, 1.5, 2.5_

- [x] 3. Add language provider to application root

  - Wrap application with LanguageProvider in main.tsx
  - Ensure LanguageProvider is above all components that need translations
  - Verify context is accessible throughout component tree
  - _Requirements: 1.1, 2.3_

- [x] 4. Update Sidebar component with language toggle and logout

  - Add language toggle button with visual indicators for current language
  - Implement logout button with proper styling and icon
  - Update all navigation item labels to use translation function
  - Update app name to use translation
  - Ensure 44x44px minimum touch targets for mobile accessibility
  - Add proper aria-labels for accessibility
  - _Requirements: 1.2, 1.3, 3.1, 3.2, 3.3, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 5. Update authentication pages

  - Translate LoginPage component (form labels, buttons, error messages)
  - Translate RegisterPage component (form labels, buttons, validation messages)
  - Update form validation error messages to use translations
  - _Requirements: 2.2, 2.3_

- [x] 6. Update farmer pages

  - Translate FarmerDashboard component
  - Translate MyProducts page (table headers, buttons, status labels)
  - Translate AddProduct and EditProduct forms
  - Translate FarmerOrders page
  - _Requirements: 2.2, 2.3_

- [x] 7. Update trader pages

  - Translate TraderDashboard component
  - Translate ProductsPage (browse products)
  - Translate ProductDetailPage
  - Translate TraderOrders page
  - _Requirements: 2.2, 2.3_

- [x] 8. Update admin pages

  - Translate AdminDashboard component
  - Translate AdminOrders page
  - Translate PendingApprovals page
  - Translate UserManagement page
  - Translate Analytics page
  - _Requirements: 2.2, 2.3_

- [x] 9. Update shared components and utilities

  - Translate ErrorAlert component messages
  - Translate LoadingSpinner text
  - Translate FormField labels and placeholders
  - Update error handler utility to use translated error messages
  - Translate toast notifications throughout the app
  - _Requirements: 2.2, 2.3_

- [x] 10. Add Hindi font support

  - Update global CSS to include Noto Sans Devanagari font for proper Hindi rendering
  - Test Hindi text rendering across different browsers
  - Ensure font fallbacks are properly configured
  - _Requirements: 2.4_

- [x] 11. Implement development-mode translation validation

  - Add console warnings for missing translations in development mode
  - Implement fallback mechanism that shows English when Hindi translation is missing
  - Add type checking to ensure all translation keys are valid
  - _Requirements: 2.5, 4.4_

- [x] 12. Update logout functionality

  - Verify logout clears authentication token from localStorage
  - Verify logout clears user data from localStorage
  - Verify logout clears React Query cache
  - Verify logout redirects to login page
  - Ensure logout button text is translated
  - _Requirements: 3.2, 3.3, 3.4, 3.5_

- [x] 13. Test language persistence and switching

  - Test that Hindi is the default language on first load
  - Test language toggle switches between Hindi and English
  - Test language preference persists after page refresh
  - Test language preference persists across browser sessions
  - Test all UI elements update when language is switched
  - _Requirements: 1.1, 1.3, 1.4, 1.5_

- [x] 14. Verify accessibility compliance

  - Test keyboard navigation for language toggle and logout button
  - Verify aria-labels are present and translated
  - Test with screen reader to ensure language changes are announced
  - Verify touch targets are at least 44x44px on mobile
  - Test on actual mobile devices
  - _Requirements: 5.4, 5.5_

- [ ]\* 15. Create translation documentation
  - Document how to add new translations
  - Document translation key naming conventions
  - Create guide for developers on using the translation system
  - _Requirements: 4.1, 4.2, 4.4_
