# Tech Stack

## Frontend

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Routing**: React Router 7
- **UI Library**: Shadcn UI (Radix UI primitives)
- **Styling**: Tailwind CSS 4 with @tailwindcss/vite plugin
- **Icons**: Lucide React
- **Utilities**: clsx, tailwind-merge, class-variance-authority

## Backend

- **Framework**: Nest.js (TypeScript)
- **Database**: MongoDB
- **Authentication**: JWT with role-based access control
- **File Uploads**: Multer

## Common Commands

### Frontend

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Lint code
pnpm lint

# Preview production build
pnpm preview
```

## Code Style

- TypeScript strict mode enabled
- ESLint configured with React hooks and React refresh plugins
- Path aliases: `@/*` maps to `./src/*`
- Functional components with hooks (React 19)
- Tailwind utility classes for styling
