# Design Document

## Overview

This design implements a comprehensive multilingual system for the FarmDirect platform with Hindi as the primary language and English as a secondary option. The solution uses React Context API for language state management, a centralized translation file for all strings, and localStorage for persistence. The design also adds a logout button to the sidebar for improved user session management.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Application                        │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           LanguageProvider (Context)                   │ │
│  │  - Current language state (hi/en)                      │ │
│  │  - Language toggle function                            │ │
│  │  - Translation function (t)                            │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│                          ▼                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Translation File                          │ │
│  │  translations.ts                                       │ │
│  │  {                                                     │ │
│  │    common: { ... },                                    │ │
│  │    navigation: { ... },                                │ │
│  │    forms: { ... },                                     │ │
│  │    ...                                                 │ │
│  │  }                                                     │ │
│  └────────────────────────────────────────────────────────┘ │
│                          │                                   │
│                          ▼                                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           UI Components                                │ │
│  │  - Sidebar (with logout & language toggle)            │ │
│  │  - All pages and forms                                 │ │
│  │  - Error messages                                      │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
                  ┌──────────────┐
                  │ localStorage │
                  │ - language   │
                  └──────────────┘
```

## Components and Interfaces

### 1. Translation System

#### Translation File Structure (`frontend/src/lib/translations.ts`)

```typescript
export type Language = "hi" | "en";

export interface Translations {
  common: {
    appName: string;
    logout: string;
    loading: string;
    error: string;
    success: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    add: string;
    search: string;
    filter: string;
    // ... more common strings
  };
  navigation: {
    dashboard: string;
    myProducts: string;
    orders: string;
    browseProducts: string;
    myOrders: string;
    allOrders: string;
    pendingApprovals: string;
    users: string;
    analytics: string;
    // ... more navigation items
  };
  auth: {
    login: string;
    register: string;
    email: string;
    password: string;
    name: string;
    phone: string;
    role: string;
    // ... more auth strings
  };
  farmer: {
    addProduct: string;
    productName: string;
    price: string;
    quantity: string;
    // ... more farmer strings
  };
  trader: {
    placeOrder: string;
    viewDetails: string;
    // ... more trader strings
  };
  admin: {
    approve: string;
    reject: string;
    pending: string;
    // ... more admin strings
  };
  orders: {
    orderStatus: string;
    pending: string;
    confirmed: string;
    shipped: string;
    delivered: string;
    cancelled: string;
    // ... more order strings
  };
  products: {
    category: string;
    inStock: string;
    outOfStock: string;
    // ... more product strings
  };
  errors: {
    networkError: string;
    unauthorized: string;
    notFound: string;
    serverError: string;
    // ... more error messages
  };
}

export const translations: Record<Language, Translations> = {
  hi: {
    common: {
      appName: "फार्मडायरेक्ट",
      logout: "लॉग आउट",
      loading: "लोड हो रहा है...",
      error: "त्रुटि",
      success: "सफलता",
      cancel: "रद्द करें",
      save: "सहेजें",
      delete: "हटाएं",
      edit: "संपादित करें",
      add: "जोड़ें",
      search: "खोजें",
      filter: "फ़िल्टर",
    },
    navigation: {
      dashboard: "डैशबोर्ड",
      myProducts: "मेरे उत्पाद",
      orders: "ऑर्डर",
      browseProducts: "उत्पाद ब्राउज़ करें",
      myOrders: "मेरे ऑर्डर",
      allOrders: "सभी ऑर्डर",
      pendingApprovals: "लंबित अनुमोदन",
      users: "उपयोगकर्ता",
      analytics: "विश्लेषण",
    },
    // ... rest of Hindi translations
  },
  en: {
    common: {
      appName: "FarmDirect",
      logout: "Logout",
      loading: "Loading...",
      error: "Error",
      success: "Success",
      cancel: "Cancel",
      save: "Save",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      search: "Search",
      filter: "Filter",
    },
    navigation: {
      dashboard: "Dashboard",
      myProducts: "My Products",
      orders: "Orders",
      browseProducts: "Browse Products",
      myOrders: "My Orders",
      allOrders: "All Orders",
      pendingApprovals: "Pending Approvals",
      users: "Users",
      analytics: "Analytics",
    },
    // ... rest of English translations
  },
};
```

#### Language Context (`frontend/src/context/LanguageContext.tsx`)

```typescript
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "hi"; // Default to Hindi
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  // Translation function with nested key support
  const t = (key: string): string => {
    const keys = key.split(".");
    let value: any = translations[language];

    for (const k of keys) {
      value = value?.[k];
    }

    // Fallback to English if translation missing
    if (!value && language === "hi") {
      let fallback: any = translations.en;
      for (const k of keys) {
        fallback = fallback?.[k];
      }
      return fallback || key;
    }

    return value || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
```

### 2. Updated Sidebar Component

The sidebar will be enhanced with:

- Language toggle button (Hindi/English)
- Logout button
- Translated navigation items

```typescript
// Key additions to Sidebar.tsx

const Sidebar = () => {
  const { language, setLanguage, t } = useLanguage();
  const { logout } = useAuthContext();

  const toggleLanguage = () => {
    setLanguage(language === "hi" ? "en" : "hi");
  };

  // Navigation items now use translation keys
  const farmerNavItems: NavItem[] = [
    {
      label: t("navigation.dashboard"),
      href: "/farmer",
      icon: LayoutDashboard,
    },
    {
      label: t("navigation.myProducts"),
      href: "/farmer/products",
      icon: Package,
    },
    {
      label: t("navigation.orders"),
      href: "/farmer/orders",
      icon: ShoppingBag,
    },
  ];

  return (
    <aside>
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Sprout className="h-6 w-6" />
        <span className="font-semibold">{t("common.appName")}</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">{/* ... nav items ... */}</nav>

      {/* User info and controls */}
      <div className="border-t p-4 space-y-3">
        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted transition-colors min-h-[44px]"
          aria-label={`Switch to ${language === "hi" ? "English" : "Hindi"}`}
        >
          <span className="text-sm font-medium">
            {language === "hi" ? "हिन्दी" : "English"}
          </span>
          <Languages className="h-4 w-4" />
        </button>

        {/* User Info */}
        <div className="flex items-center gap-3">
          {/* ... user avatar and name ... */}
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors min-h-[44px]"
          aria-label={t("common.logout")}
        >
          <LogOut className="h-4 w-4" />
          {t("common.logout")}
        </button>
      </div>
    </aside>
  );
};
```

### 3. Custom Hook for Translations

```typescript
// frontend/src/hooks/useTranslation.ts
export const useTranslation = () => {
  const { t, language, setLanguage } = useLanguage();

  return {
    t,
    language,
    setLanguage,
    isHindi: language === "hi",
    isEnglish: language === "en",
  };
};
```

## Data Models

### Language Preference Storage

```typescript
// localStorage schema
{
  "language": "hi" | "en"  // User's selected language
}
```

### Translation Key Type Safety

```typescript
// Type-safe translation keys
type TranslationKey =
  | `common.${keyof Translations["common"]}`
  | `navigation.${keyof Translations["navigation"]}`
  | `auth.${keyof Translations["auth"]}`
  | `farmer.${keyof Translations["farmer"]}`
  | `trader.${keyof Translations["trader"]}`
  | `admin.${keyof Translations["admin"]}`
  | `orders.${keyof Translations["orders"]}`
  | `products.${keyof Translations["products"]}`
  | `errors.${keyof Translations["errors"]}`;

// Enhanced t function with type safety
const t = (key: TranslationKey): string => {
  /* ... */
};
```

## Error Handling

### Missing Translation Handling

1. **Primary Strategy**: If a Hindi translation is missing, fall back to English
2. **Secondary Strategy**: If both are missing, return the translation key itself
3. **Development Warning**: In development mode, log missing translations to console

```typescript
const t = (key: string): string => {
  const value = getNestedValue(translations[language], key);

  if (!value) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        `Missing translation for key: ${key} in language: ${language}`
      );
    }

    // Fallback to English
    if (language !== "en") {
      const fallback = getNestedValue(translations.en, key);
      if (fallback) return fallback;
    }

    // Return key as last resort
    return key;
  }

  return value;
};
```

### Language Toggle Error Handling

- Wrap language toggle in try-catch to handle localStorage errors
- If localStorage fails, maintain in-memory state only
- Show user-friendly error message if language switch fails

## Testing Strategy

### Unit Tests

1. **Translation Function Tests**

   - Test correct translation retrieval for both languages
   - Test fallback mechanism when translation missing
   - Test nested key access
   - Test type safety of translation keys

2. **Language Context Tests**

   - Test default language is Hindi
   - Test language switching
   - Test localStorage persistence
   - Test context provider and consumer

3. **Sidebar Component Tests**
   - Test language toggle button renders
   - Test logout button renders
   - Test navigation items use translations
   - Test language switch updates UI

### Integration Tests

1. **End-to-End Language Switch**

   - Navigate through app in Hindi
   - Switch to English
   - Verify all text updates
   - Refresh page and verify language persists

2. **Logout Flow**
   - Click logout button
   - Verify redirect to login page
   - Verify token cleared
   - Verify cannot access protected routes

### Accessibility Tests

1. **Keyboard Navigation**

   - Tab to language toggle
   - Tab to logout button
   - Activate with Enter/Space

2. **Screen Reader**

   - Verify aria-labels are translated
   - Verify language change announced
   - Verify logout action announced

3. **Touch Targets**
   - Verify 44x44px minimum on mobile
   - Test on actual mobile devices

## Implementation Notes

### Font Support for Hindi

Ensure proper Devanagari script rendering:

```css
/* In index.css or global styles */
body {
  font-family: "Inter", "Noto Sans Devanagari", system-ui, sans-serif;
}
```

### Performance Considerations

1. **Translation File Size**: Keep translations in a single file for simplicity. If it grows too large (>100KB), consider code-splitting by feature
2. **Context Re-renders**: Memoize translation function to prevent unnecessary re-renders
3. **localStorage Access**: Access localStorage only on mount and language change, not on every render

### Migration Strategy

1. Create translation file with all current strings
2. Add LanguageProvider to app root
3. Update Sidebar component first (as proof of concept)
4. Gradually update other components page by page
5. Use search/replace for common patterns

### Developer Experience

1. **VS Code Autocomplete**: TypeScript types enable autocomplete for translation keys
2. **Missing Translation Detection**: Development warnings help identify gaps
3. **Consistent Naming**: Use dot notation (e.g., `common.save`, `navigation.dashboard`)
4. **Documentation**: Add comments in translation file for context

## Security Considerations

1. **XSS Prevention**: All translations are static strings, no user input interpolation
2. **localStorage**: Language preference is not sensitive data
3. **Logout**: Ensure complete session cleanup (token, user data, query cache)

## Future Enhancements

1. **Additional Languages**: Structure supports easy addition of more languages
2. **Dynamic Translation Loading**: Load translations on demand for better performance
3. **Translation Management**: Consider using a translation management system for larger scale
4. **RTL Support**: If adding languages like Urdu, implement RTL layout support
5. **Pluralization**: Add support for plural forms if needed
6. **Date/Number Formatting**: Localize dates and numbers based on language
