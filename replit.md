# FLUXO - AI Social Commerce Automation Platform

## Overview

FLUXO is a bilingual (English/Arabic) AI-powered social commerce automation platform designed for Facebook, Instagram, and Messenger. The application provides intelligent automation for customer replies, sales processes, and engagement tracking across social media platforms. It features a modern SaaS-grade interface with full RTL/LTR support and real-time analytics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR
- Wouter for lightweight client-side routing
- React Query (TanStack Query) for server state management and caching

**UI Component System**
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Custom theme system supporting light/dark modes with CSS variables
- Component aliases configured for clean imports (@/components, @/lib, etc.)

**Internationalization**
- Custom language context provider managing English/Arabic translations
- RTL/LTR layout switching based on selected language
- Bidirectional text support with Arabic font optimization (Cairo/Tajawal fonts)
- Language state persisted across sessions

**State Management Strategy**
- React Query for API data fetching, caching, and synchronization
- React Context for global UI state (theme, language)
- Local component state for form inputs and UI interactions
- No global state management library needed due to server-state focus

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API endpoints
- TypeScript for type safety across server code
- HTTP server instance for potential WebSocket upgrades
- Middleware chain for JSON parsing, URL encoding, and logging

**API Design**
- RESTful API endpoints under `/api` prefix
- Resource-based routing (posts, replies, keywords, conversations, messages)
- Standard HTTP methods (GET, POST, PATCH, DELETE)
- Zod validation schemas for request body validation
- Consistent error handling with appropriate status codes

**Storage Layer**
- Abstract storage interface (IStorage) for data operations
- In-memory storage implementation for development
- Schema definitions in shared directory for type consistency
- Support for PostgreSQL through Drizzle ORM configuration
- Database migrations managed through drizzle-kit

**Development Workflow**
- Vite middleware integration for development mode
- Hot module replacement for client code
- Automatic server restart on file changes
- Static file serving for production builds

### Data Storage Solutions

**Database Schema Design**
- Users table for authentication
- Posts table tracking social media content across platforms
- Replies table storing bilingual auto-reply templates
- Keywords table for intelligent reply matching
- Conversations and Messages tables for inbox management
- Analytics data aggregation capabilities
- Settings table for user preferences

**ORM & Database Access**
- Drizzle ORM for type-safe database queries
- PostgreSQL as production database
- Zod schemas generated from Drizzle tables for validation
- Migration system for schema changes
- Connection pooling through pg library

**Data Model Characteristics**
- UUID primary keys for distributed system compatibility
- Timestamp tracking for audit trails
- JSONB fields for flexible metadata storage
- Array fields for keyword lists
- Enum-like text fields for status/category tracking

### Authentication & Authorization

**Authentication Strategy**
- User credentials stored with hashed passwords
- Username-based authentication system
- Session management infrastructure planned
- User lookup by ID and username methods
- Secure password storage (implementation pending)

**Session Management**
- Express-session middleware configured
- PostgreSQL session store (connect-pg-simple)
- Cookie-based session tracking
- Session persistence across server restarts

### External Dependencies

**Social Media Platform APIs**
- Facebook Graph API integration (planned)
- Instagram Business API (planned)
- Messenger Platform API (planned)
- OAuth flows for platform authorization
- Webhook receivers for real-time updates

**AI & NLP Services**
- OpenAI API for intelligent reply generation
- Google Generative AI (Gemini) integration
- Natural language processing for keyword matching
- Sentiment analysis for customer interactions
- Multilingual support for English/Arabic

**Email Services**
- Nodemailer for transactional emails
- Email templates for notifications
- SMTP configuration support

**Payment Processing**
- Stripe integration for subscription management
- Webhook handling for payment events
- Customer portal access

**Third-Party Libraries**
- React Hook Form with Zod resolvers for form validation
- Recharts for data visualization and analytics
- date-fns for date manipulation
- nanoid for unique ID generation
- xlsx for data export functionality
- React Icons for social platform icons

**Development Tools**
- Replit-specific plugins for development environment
- ESBuild for server bundling in production
- PostCSS with Autoprefixer for CSS processing
- TypeScript compiler for type checking

**Infrastructure Considerations**
- Environment variable configuration for database URL
- Build optimization with dependency bundling
- Static asset serving in production
- CORS middleware for API access
- Rate limiting for API protection