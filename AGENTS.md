# AGENTS.md - Kisan Seva

## Project Overview
Kisan Seva is a mobile-first Progressive Web App (PWA) for farmers and local business owners to manage transactions, access weather alerts, and run one or more shops from a single unified account.

## Critical Rules

### Tech Stack Is Fixed
```text
UI: Tailwind CSS + ShadCN UI ONLY
State: Redux Toolkit ONLY
Auth: Better Auth ONLY (https://better-auth.com)
i18n: next-intl ONLY (https://next-intl.dev/)
Forms: React Hook Form + Zod
DB: MongoDB + Mongoose ONLY
API: Next.js Route Handlers ONLY
Date/Time: date-fns ONLY
```

### Never Use
```text
Axios, React Query, SWR
Raw MongoDB collection access
Any other i18n/auth/state libraries
Any other date/time library when date-fns can do the job
```

## Authentication Rules

### Phone-Only Identity
```text
One phone = ONE user account
One account = Farmer + Multiple Shops
NO separate farmer/seller accounts
NO role selection during signup/login
```

### OTP Flow
```text
1. Enter phone only
2. Generate 6-digit OTP (5-10 min expiry)
3. Store hashed OTP in MongoDB
4. Verify -> create session + isPhoneVerified=true
5. Resend cooldown: 60 seconds
```

### Start Screen
```text
Get Started | Login
-> same OTP flow
Onboarding -> Home
```

## Data Models

### User
```ts
{
  phone: string, // unique
  name: string,
  email?: string,
  address?: string,
  isPhoneVerified: boolean
}
```

### Shop
```ts
{
  ownerId: string,
  name: string,
  address: string,
  categories: string[],
  image?: string
}
```

### Product
```ts
{
  shopId: string,
  ownerId: string,
  name: string,
  images?: string[], // max 5
  category: string,
  price: number,
  unit: string,
  stockQuantity: number,
  description?: string,
  customFields?: {
    name: string,
    value: string
  }[]
}
```

### Transaction
```ts
{
  userId: string,
  shopId?: string,
  scope: "personal" | "shop",
  type: "income" | "expense",
  category: string,
  amount: number,
  date: Date,
  note?: string,
  reference?: {
    name: string,
    phone?: string
  }
}
```

Notes: `reference` is optional customer/supplier/partner info.

## Internationalization

### File Structure
```text
/messages/en/
  common.json        # Buttons, labels
  auth.json          # Login, OTP, errors
  farmer.json        # Dashboard, farmer UI
  shop.json          # Shop management
  transactions.json  # Income/expense UI
  weather.json       # Weather alerts
```

### Usage Rules
```ts
// Server
const t = await getTranslations("auth");

// Client
const t = useTranslations("auth");
```

### Never
```text
Hardcode text
Use global translations
Create giant translation files
```

## Folder Structure
```text
lib/
  schemas/     # Zod schemas
  utils/       # Helpers
  common/      # Constants, formatters

db/            # Mongoose models + connection

components/
  shared/      # Reusables used across multiple features/pages
  ui/          # ShadCN components

app/
  (main)/
    (shops)/
    (farmers)/
  api/         # Route handlers for ALL mutations
```

### Page-Level Component Rule
```text
Do NOT put page-specific forms/components in components/shared.
Keep them inside the page folder with the route.

Examples:
transactions/
  page.tsx
  Transactions.tsx

new/
  page.tsx
  TransactionForm.tsx
```

Use `components/shared` only when the component is reused across multiple pages/features.

## UI/UX Rules

### Mobile-First Design
```text
Large touch targets
Card-based layout
Minimal text + icons
Clear alerts/highlights
```

### ShadCN Priority
```text
1. ALWAYS use a ShadCN component first
2. Extend it with Tailwind when needed
3. Create a custom component ONLY when extremely necessary
```

Available ShadCN examples: `Button`, `InputOTP`, `Card`, `Dialog`, `Toast`, `Table`.

### Styling Rules
```text
Always use the project's theme variables for colors, spacing, borders, and visual tokens.
Do not hardcode one-off colors or values when a theme variable already exists.
Prefer existing utility patterns already used in the app.
```

### Typography Rules
```text
Global CSS already defines the default styling for tags like h1, h2, h3, p, etc.
Prefer semantic HTML tags and use those default styles first.
Only override typography when there is a clear design need.
```

## Architecture Principles

### 1. API Routes + Server Pages
```text
ALL mutations -> app/api/
Initial data reads -> server pages/server components
Keep logic server-side when possible
Avoid client-heavy fetching for first load
```

### 2. Redux Usage
```text
Global: user, UI state, filters
Forms: React Hook Form
```

### 3. Validation Layers
```text
Forms: Zod + React Hook Form
Reuse common schema helpers before making custom field schemas
DB: Mongoose schemas
Never trust frontend input
```

### 4. Date/Time Handling
```text
Use date-fns for all date/time parsing, formatting, calculations, and comparisons.
Do not introduce custom date helpers or other date libraries unless explicitly approved.
```

## Onboarding Flow
```text
1. Phone -> OTP -> Verify
2. Basic Profile (name, email?, address)
3. Optional: Add First Shop
4. -> Home Dashboard
```

Key rule: user can skip shop setup and add it later.

## Feature Phases

### Phase 1: Core Auth + Transactions
```text
Phone OTP auth
Unified onboarding
Personal transactions (with reference)
```

### Phase 2: Shops
```text
Multi-shop management
Shop transactions
Products under each shop
Each product should support:
- name
- multiple images (max 5)
- category
- price
- unit
- stock quantity
- description
- dynamic custom fields (name + value)
```

### Phase 3: Farmer Features
```text
Weather alerts
Farmer dashboard
```

### Phase 4: Advanced
```text
WhatsApp integration
AI features
```

## PWA Requirements
```text
Install prompt
Native app feel
Optimized for low-end devices
Fast loading
```

## Coding Rules

### Must Do
```text
Add translations for ALL UI text
Use ShadCN components first
Use project theme variables for styling
Use date-fns for date/time work
Use API routes for mutations
Use Zod + Mongoose validation
Keep layouts mobile-first responsive
Reuse components only when truly shared
Keep page-specific UI in the page folder
Keep products scoped under a shop, not as a top-level standalone owner feature
Support up to 5 product images per product
Support dynamic product custom fields as name/value pairs
Keep repeated file-upload logic shared and reusable when used across multiple features
```

### Never Do
```text
Add new libraries without asking
Hardcode text
Hardcode visual styles when theme variables already exist
Build custom UI before checking ShadCN
Put page-only forms in components/shared
Write client-side heavy logic unnecessarily
Break folder structure
Use raw MongoDB access
Create role-based accounts
```

## Core Philosophy
```text
Simple > Smart
Usable > Perfect
Fast > Fancy
```

Built for farmers:
```text
Less clicks
Clear icons
Big buttons
Works offline
```

## Agent Rules
```text
1. Follow the tech stack strictly
2. Ask before:
   - adding new libraries
   - adding new folders
   - breaking structure
3. Prioritize:
   - simplicity
   - mobile performance
   - farmer usability
4. Preferred flow:
   - POST/PUT/DELETE via app/api route handlers
   - GET data in server pages/components when possible
   - forms should build from common schema helpers first
   - ShadCN first, custom only if absolutely needed
   - theme variables first for styling
   - semantic tags first for typography
   - keep page-specific files in the route folder
5. When unsure -> ask
```
