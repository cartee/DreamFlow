# Overview

Crew Gear is a comprehensive Progressive Web App (PWA) designed for landscaping companies to manage equipment reservations, track usage, and handle service requests. The application features role-based access control with four distinct user roles (Crew Member, Crew Lead, Shop Tech, Admin), offline-first architecture, and real-time updates via WebSocket connections. The system provides equipment catalog management, smart scheduling with conflict detection, issue reporting, and service request workflows optimized for field use.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a modern React-based stack with TypeScript for type safety. The UI is built with **Tailwind CSS** and **Shadcn/UI components** for a consistent, mobile-optimized design system. **Wouter** handles client-side routing, while **React Query** manages data fetching, caching, and synchronization. Form validation is handled by **React Hook Form** with **Zod** schemas for robust input validation.

The app follows a **Progressive Web App (PWA)** architecture with offline-first capabilities, service worker implementation for caching, and push notification support. The interface is designed with a responsive mobile-first approach featuring bottom navigation, left/right drawers, and touch-friendly interactions.

## Backend Architecture
The backend uses **Express.js** with TypeScript running on Node.js. The application implements a RESTful API design with real-time capabilities through **WebSocket** connections for live updates on reservations, issues, and service requests.

Session management is handled through connect-pg-simple with PostgreSQL session storage. The API includes comprehensive CRUD operations for all entities (users, equipment, reservations, issues, service requests) with proper error handling and logging middleware.

## Database Design
The system uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations and schema management. The database schema includes:

- **Users table** with role-based access (CrewMember, CrewLead, ShopTech, Admin)
- **Equipment management** with categories, locations, and status tracking
- **Reservation system** with conflict detection and approval workflows  
- **Issue tracking** with severity levels and status management
- **Service requests** with GPS location support and technician assignment
- **Audit logging** for all critical operations

Database enums ensure data consistency for user roles, equipment status, reservation status, issue severity, and service request types.

## Authentication & Authorization
The application implements a simplified authentication system using email-based login with role-based access control. User sessions are managed server-side with PostgreSQL session storage. The frontend maintains authentication state through React Context and localStorage persistence.

Role-based permissions control access to different features:
- **Crew Members** can view/reserve equipment and report issues
- **Crew Leads** can approve reservations for their team
- **Shop Techs** handle service requests and equipment status updates  
- **Admins** have full system access and management capabilities

## State Management
The application uses multiple state management approaches:
- **React Query** for server state management and caching
- **React Context** for authentication state
- **Zustand stores** for client-side state (equipment filters, auth persistence)
- **Local/session storage** for offline data persistence

## Real-time Features
WebSocket connections provide real-time updates for:
- Reservation status changes and approvals
- Equipment availability updates
- Issue status updates and technician assignments
- Service request assignments and completions

## Offline Architecture
The PWA implements offline-first architecture with:
- Service worker for resource caching
- IndexedDB for offline data storage
- Queue-based sync for actions performed offline
- Automatic retry mechanisms when connection is restored

# External Dependencies

## Database & ORM
- **@neondatabase/serverless** - Neon serverless PostgreSQL driver
- **drizzle-orm** - Type-safe ORM for database operations
- **drizzle-kit** - Database migration and schema management
- **connect-pg-simple** - PostgreSQL session store for Express sessions

## UI Framework & Components  
- **@radix-ui/react-*** - Comprehensive set of accessible UI primitives
- **@tanstack/react-query** - Server state management and data synchronization
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** - Component variant management
- **cmdk** - Command palette component

## Form Management & Validation
- **react-hook-form** - Performant forms with easy validation
- **@hookform/resolvers** - Validation resolvers for react-hook-form
- **zod** - TypeScript-first schema validation
- **drizzle-zod** - Zod schema generation from Drizzle schemas

## Development & Build Tools
- **vite** - Fast build tool and dev server
- **@vitejs/plugin-react** - React plugin for Vite
- **typescript** - Type safety and developer experience
- **tsx** - TypeScript execution engine for Node.js
- **esbuild** - JavaScript bundler for production builds

## Utilities & Helpers
- **date-fns** - Modern JavaScript date utility library
- **clsx** - Utility for constructing className strings
- **wouter** - Minimalist routing for React
- **ws** - WebSocket library for real-time communication
- **nanoid** - URL-safe unique string ID generator