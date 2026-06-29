# ToolHive V5

ToolHive is an enterprise-grade platform for discovering, managing, and utilizing AI tools, workflows, and collections.

## Architecture & Organization

This project strictly follows a feature-first architecture pattern using Next.js App Router.

### Directory Structure

```text
src/
├── actions/        # Server actions
├── app/            # Next.js App Router pages and layouts
├── components/     # Global/Shared React components
│   ├── dashboard/  # Dashboard specific shared components
│   ├── landing/    # Landing page components
│   ├── layout/     # Structural components (Navbar, Footer, Sidebar)
│   ├── shared/     # Generic shared components
│   └── ui/         # Shadcn UI or base UI components
├── config/         # Environment variables and configuration files
├── constants/      # Global constants, routes, enums
├── features/       # Feature-driven modules (encapsulated domains)
│   ├── admin/
│   ├── auth/
│   ├── blog/
│   ├── collections/
│   ├── dashboard/
│   ├── profile/
│   ├── search/
│   ├── tools/
│   └── workflows/
├── hooks/          # Global React hooks
├── lib/            # Third-party library initializations (e.g., Prisma, Redis)
├── models/         # Database models (Mongoose)
├── providers/      # React Context providers (Theme, Auth, etc.)
├── schemas/        # Zod validation schemas
├── services/       # External API services
├── styles/         # Global styles and Tailwind configuration
├── types/          # Global TypeScript definitions
├── utils/          # Helper functions (cn, formatDate, etc.)
├── validators/     # Custom validation logic
└── proxy.ts        # Replaces middleware.ts for custom edge routing
```

## Tech Stack

- **Framework:** Next.js (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, CSS Variables, class-variance-authority, clsx, tailwind-merge
- **UI:** shadcn/ui (customized), Lucide Icons, next-themes
- **Animations:** Framer Motion, Lenis, React Three Fiber, GSAP
- **Forms & Validation:** React Hook Form, Zod
- **Utilities:** date-fns, nanoid, sonner, lodash-es
- **Backend & DB:** Mongoose, Auth.js v5 (next-auth@beta)
- **Infrastructure:** Sentry (Monitoring), PostHog (Analytics), Upstash (Redis), Resend (Emails), UploadThing (File Uploads)
- **Code Quality:** ESLint, Prettier, Husky, lint-staged, commitlint

## Development

### Prerequisites

- Node.js (v20+ recommended)
- npm or pnpm

### Getting Started

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:
   Create a `.env.local` file based on the required configurations in `src/config/env.ts`.

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Scripts

- `npm run dev` - Starts the development server.
- `npm run build` - Builds the app for production.
- `npm run start` - Runs the built app in production mode.
- `npm run lint` - Lints the codebase using ESLint.
- `npm run lint:fix` - Fixes linting errors.
- `npm run format` - Formats code using Prettier.
- `npm run format:check` - Checks if code is formatted.
- `npm run typecheck` - Runs TypeScript compiler checks without emitting files.

## Coding Conventions

- **Strict TypeScript:** No `any`. Utilize Zod for boundary validations.
- **Feature-First:** Code related to a specific domain (e.g., Auth) should be housed within `src/features/auth/` rather than scattered globally.
- **Server Components Default:** Use Server Components by default to optimize bundle size. Use `'use client'` only when React state or browser APIs are required.
- **Design Tokens:** Use predefined CSS variables for colors, typography, spacing, and radius. Avoid hard-coding hex values or arbitrary spaces.

## Branching & Commits

This repository enforces Conventional Commits via Husky and `commitlint`.
All branch names should indicate the scope of work (e.g., `feat/auth-setup`, `fix/navbar-bug`).
