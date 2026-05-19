# Project Structure

## Root Layout

```
/
├── backend/          # Nest.js API (to be implemented)
├── frontend/         # React + Vite application
└── plan.md          # Detailed project specification
```

## Frontend Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── ui/          # Shadcn UI components
│   ├── lib/             # Utility functions (cn helper, etc.)
│   ├── assets/          # Static assets (images, icons)
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point with router setup
│   └── index.css        # Global styles
├── public/              # Public static files
└── vite.config.ts       # Vite configuration
```

## Architecture Patterns

### Frontend

- **Component Organization**: UI components in `components/ui/`, feature components at feature level
- **Routing**: React Router with role-based route protection (to be implemented)
- **State Management**: React hooks (useState, useContext for auth/user state)
- **API Integration**: Fetch/Axios calls to Nest.js backend

### Planned Views

- **Public**: Login, Register
- **Farmer**: Dashboard, My Products, New Product Form, Orders
- **Trader**: Browse Products, Product Details, My Orders
- **Admin**: Dashboard, Pending Approvals, User Management, Reports

## Configuration Files

- `vite.config.ts`: Vite config with React plugin, Tailwind, and path aliases
- `tsconfig.json`: TypeScript project references
- `tsconfig.app.json`: App-specific TypeScript config
- `tsconfig.node.json`: Node/Vite TypeScript config
- `components.json`: Shadcn UI configuration
- `eslint.config.js`: ESLint rules
