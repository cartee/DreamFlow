# Crew Gear - Equipment Management System

A comprehensive Progressive Web App (PWA) for landscaping companies to manage equipment reservations, track usage, and handle service requests with role-based access and offline capabilities.

![Crew Gear](https://img.shields.io/badge/status-production--ready-brightgreen)
![PWA](https://img.shields.io/badge/PWA-enabled-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-ready-blue)

## Features

### 🔧 Equipment Management
- **Comprehensive Equipment Catalog** - Track all tools and equipment with photos, specifications, and QR codes
- **Real-time Status Tracking** - Monitor equipment availability, location, and condition
- **QR Code Integration** - Quick equipment lookup and check-in/out via QR scanning
- **Category & Location Organization** - Organize equipment by type and storage location

### 📅 Reservation System
- **Smart Scheduling** - Reserve equipment with conflict detection and approval workflows
- **Calendar Integration** - Visual calendar view with drag-and-drop functionality
- **Conflict Resolution** - Automatic suggestions for alternative times or similar equipment
- **Role-based Approvals** - Crew leads can approve/override reservations for their team

### 🛠️ Issue & Service Management
- **Issue Reporting** - Report equipment problems with photos and severity levels
- **Service Requests** - Request on-site service (fuel, oil, attachments) with GPS location
- **Technician Dashboard** - Shop techs can claim, track, and complete service requests
- **Service History** - Complete maintenance logs and audit trails

### 👥 User & Role Management
- **Role-based Access Control** - Four user roles with specific permissions
  - **Crew Member**: View/reserve equipment, report issues
  - **Crew Lead**: Approve reservations, manage team bookings
  - **Shop Tech**: Handle service requests, update equipment status
  - **Admin**: Full system access, user management, reporting
- **Multi-crew Support** - Users can belong to multiple crews with easy switching

### 📱 Progressive Web App
- **Offline-first Architecture** - Continue working without internet connection
- **Push Notifications** - Real-time updates for reservations, issues, and service requests
- **Mobile-optimized UI** - Touch-friendly interface designed for field use
- **Dark Mode Support** - Automatic light/dark theme switching

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** with Shadcn/UI components
- **React Query** for data fetching and caching
- **Wouter** for client-side routing
- **React Hook Form** with Zod validation
- **Material Icons** for consistent iconography

### Backend
- **Node.js** with Express and TypeScript
- **Drizzle ORM** with PostgreSQL
- **Supabase** for database hosting and real-time features
- **WebSockets** for real-time updates
- **JWT Authentication** with role-based permissions

### Infrastructure
- **PostgreSQL** database with Row Level Security (RLS)
- **Supabase Storage** for file uploads
- **Service Worker** for offline functionality
- **Web Push API** for notifications

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL database (via Supabase)
- Modern web browser with PWA support

### 1. Environment Setup

Create a Supabase project and get your database URL:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard/projects)
2. Create a new project
3. Go to Settings → Database → Connection string
4. Copy the URI from "Transaction pooler"
5. Replace `[YOUR-PASSWORD]` with your database password

Create `.env` file in the project root:

```env
# Database
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"

# Optional: If using external APIs
VITE_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
