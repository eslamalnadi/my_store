# السفيرة (Al-Safira) - E-commerce Accessories Store

## Overview

This is a full-stack e-commerce application for a luxury accessories store called "السفيرة" (Al-Safira). The application is built with a React frontend and Express backend, featuring an Arabic RTL interface, product catalog, shopping cart, order management, and an admin dashboard for store management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: 
  - React Query (@tanstack/react-query) for server state
  - React Context (StoreProvider) for client-side cart state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS v4 with custom CSS variables for theming
- **Animations**: Framer Motion for smooth transitions
- **Build Tool**: Vite

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit Auth integration using OpenID Connect (OIDC)
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage
- **API Design**: RESTful JSON API with Zod validation

### Data Storage
- **Database**: PostgreSQL (required via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts` - contains all table definitions
- **Tables**:
  - `categories` - Product categories with name, slug, and image
  - `products` - Product catalog with name, description, price, image, category reference, and featured flag
  - `orders` - Customer orders with contact info and order items (JSON)
  - `settings` - Store configuration (name, social media links, contact info)
  - `users` - User accounts for Replit Auth
  - `sessions` - Session storage for authentication

### Authentication
- Uses Replit Auth with OIDC protocol
- Session-based authentication with PostgreSQL session storage
- Protected admin routes require authentication via `isAuthenticated` middleware
- User data stored in `users` table with automatic upsert on login

### Key Design Patterns
- **Shared Types**: Schema definitions in `shared/` directory are shared between frontend and backend
- **Storage Interface**: `IStorage` interface in `server/storage.ts` abstracts database operations
- **Query Hooks**: Custom React Query hooks in `client/src/lib/queries.ts` for data fetching
- **Component Library**: Extensive shadcn/ui components in `client/src/components/ui/`

### Build Configuration
- Development: Vite dev server with HMR on port 5000
- Production: Vite builds to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Database migrations: Drizzle Kit with `npm run db:push`

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database schema management and migrations

### Authentication
- **Replit Auth**: OIDC-based authentication
- **Required Environment Variables**:
  - `DATABASE_URL` - PostgreSQL connection string
  - `SESSION_SECRET` - Secret for session encryption
  - `ISSUER_URL` - OIDC issuer (defaults to Replit)
  - `REPL_ID` - Replit application identifier

### Third-Party Services
- **Google Fonts**: Tajawal, Cairo, and Playfair Display fonts for Arabic/English typography

### Key NPM Packages
- `drizzle-orm` / `drizzle-zod` - Database ORM and schema validation
- `@tanstack/react-query` - Server state management
- `framer-motion` - Animation library
- `wouter` - Client-side routing
- `zod` - Runtime type validation
- `passport` - Authentication middleware
- `openid-client` - OIDC client for Replit Auth