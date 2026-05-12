# AGENTS.md - Kisan Kalyan

## Project Overview
Kisan Kalyan is a mobile-first Progressive Web App (PWA) for farmers and local business owners to manage personal transactions, run multiple shops, publish products to a marketplace, maintain profile details, and receive app notifications from a single unified account.

## Current Stack

### Core Tech
```text
Framework: Next.js App Router
UI: Tailwind CSS + ShadCN UI
Forms: React Hook Form + Zod
Auth: Better Auth + Firebase phone authentication
DB: MongoDB + Mongoose
i18n: next-intl
Date/Time: date-fns
Uploads: ImageKit
Maps/Address: Google Places + browser geolocation
Notifications: Firebase Cloud Messaging (web push)
```

### Current Notes
```text
The app currently uses Firebase for phone OTP delivery/verification and then completes login/signup through Better Auth.
The app currently stores locale messages in per-locale JSON files, not split namespace files.
Profile and shop addresses use normalized address metadata with GeoJSON coordinates.
```

## Guardrails

### Prefer
```text
ShadCN components first, Tailwind second
Server components for initial reads
Route handlers for data mutations
Colocated route-folder components for page-specific UI
Shared helpers for repeated uploads, address parsing, and API responses
Theme tokens and existing utility patterns before custom styling
```

### Avoid
```text
Adding new libraries without asking
Hardcoding UI text
Putting page-only components in components/shared
Bypassing shared validation helpers
Raw MongoDB collection access when a Mongoose model exists
Client-heavy first-load data fetching when the server can do it
Breaking the existing route or message structure without asking
```

## Authentication

### Identity Model
```text
One phone number = one account
One account can manage farmer activity and multiple shops
No separate role-based auth flows
```

### Current Auth Flow
```text
1. User enters Indian mobile number
2. Firebase phone auth sends OTP with invisible reCAPTCHA
3. Client verifies OTP and gets Firebase ID token
4. /api/auth/phone/complete verifies the Firebase token
5. Better Auth signs in existing user or signs up a new one
6. User is redirected based on onboarding/profile/shop state
```

### Auth Rules
```text
Do not build a parallel custom OTP store unless explicitly requested
Keep phone auth centered around Firebase phone verification + Better Auth completion
Preserve the single-account-per-phone rule
Keep post-auth routing logic aligned with lib/common/auth.ts
```

## Current Data Model

### Better Auth User
```ts
{
  id: string;
  email: string;
  name: string;
  phone: string;
  address?: string | null;
  addressLatitude?: number | null;
  addressLongitude?: number | null;
  addressPlaceId?: string | null;
}
```

### UserAddress
```ts
{
  userId: string;
  addressDetails: {
    formattedAddress: string;
    placeId?: string | null;
    state?: string | null;
    stateCode?: string | null;
    district?: string | null;
    city?: string | null;
    postalCode?: string | null;
    country?: string | null;
    countryCode?: string | null;
    locality?: string | null;
    sublocality?: string | null;
    location?: {
      type: "Point";
      coordinates: [longitude, latitude];
    } | null;
  };
}
```

### Shop
```ts
{
  ownerId: string;
  name: string;
  addressDetails: AddressDetails;
  categories: ("seeds" | "fertilizer" | "tools" | "irrigation")[];
  image?: string | null;
}
```

### Product
```ts
{
  shopId: string;
  ownerId: string;
  name: string;
  images: string[];
  image?: string | null; // legacy fallback, keep compatibility
  category: string;
  price: number;
  unit: "kg" | "g" | "liter" | "ml" | "packet" | "piece" | "bag" | "box" | "quintal";
  stockQuantity: number;
  description?: string | null;
  customFields: { name: string; value: string }[];
}
```

### Transaction
```ts
{
  userId: string;
  shopId?: string | null;
  scope: "personal" | "shop";
  type: "income" | "expense";
  category: "seeds" | "fertilizer" | "food" | "medical" | "sale" | "diesel" | "repair" | "other";
  amount: number;
  date: Date;
  note?: string | null;
  reference?: {
    name: string;
    phone?: string | null;
  };
}
```

### NotificationDevice
```ts
{
  userId: string;
  token: string;
  platform: "web";
  userAgent?: string | null;
  isActive: boolean;
  lastSeenAt: Date;
}
```

## Internationalization

### Current Structure
```text
/messages/en.json
/messages/hi.json
```

### Usage Rules
```ts
// Server
const t = await getTranslations("Namespace");

// Client
const t = useTranslations("Namespace");
```

### i18n Rules
```text
Do not hardcode UI text
Add keys to both en.json and hi.json
Keep keys grouped by namespace inside each locale file
Use the existing namespace patterns already present in the repo
Locale preference is stored in the "locale" cookie
Supported locales are currently: en, hi
```

## Folder Structure

### Current App Areas
```text
app/
  (main)/
    auth/
    marketplace/
    my-shops/
    profile/
    transactions/
  api/
    auth/
    upload/
    users/
  home/
```

### Shared Code
```text
components/shared/   # reusable cross-feature mobile layout and shared forms
components/ui/       # ShadCN UI primitives
db/                  # connection, session helper, mongoose schemas
lib/                 # app helpers, auth, uploads, address, marketplace, notifications
lib/common/          # API/auth/firebase helpers
lib/i18n/            # locale config + request config
messages/            # locale JSON files
```

### Component Placement Rule
```text
Keep page-specific UI inside the route folder.
Use components/shared only when the component is reused across multiple features or routes.
```

Examples:
```text
app/(main)/transactions/
  page.tsx
  Transactions.tsx

app/(main)/my-shops/[id]/products/
  page.tsx
  ProductForm.tsx
  ProductDetails.tsx
```

## Current Feature Areas

### Live/Core Areas
```text
Phone auth
Home/start screen
Profile settings and profile editing
Language preference switching
Notification permission and notification device registration
Personal and shop transactions
Multi-shop management
Product inventory with up to 5 images
Marketplace shop and product discovery pages
Global/loading/error states for major routes
```

### External Service Integrations
```text
Firebase Auth for phone OTP
Firebase Messaging for web push notifications
Google Places autocomplete and reverse geocoding
ImageKit for image uploads
```

## API and Server Rules

### Mutation Pattern
```text
Prefer app/api route handlers for data writes
Keep request validation in Zod
Keep persistence in Mongoose models
Return responses through shared API response helpers when possible
```

### Allowed Exception
```text
Simple server-only preference actions, such as locale cookie updates, may stay in colocated server actions when they do not belong in a data API.
```

## Forms and Validation

### Current Sources of Truth
```text
Common field helpers: lib/formSchemaFunctions.ts
Feature schemas: lib/formSchemas.ts
Mongoose schemas: db/schemas.ts
```

### Rules
```text
Build new forms from existing shared schema helpers first
Keep client validation and server validation aligned
Do not trust uploaded URLs, address metadata, or client-calculated values without server validation
Preserve maxProductImages = 5 unless requirements change
Keep custom product fields as name/value pairs
```

## Address Rules

### Current Pattern
```text
Use the shared AddressField component for rich address entry
Capture formatted address plus metadata such as placeId, district, state, locality, and coordinates
Use lib/address.ts helpers to build and transform address data
Store normalized address details in UserAddressModel and ShopModel
```

### Do Not
```text
Reduce addresses back to plain strings when detailed address metadata is already available
Duplicate Google Place parsing logic in multiple features
```

## Upload Rules

### Current Pattern
```text
Use /api/upload for authenticated uploads
Use lib/uploadImageFiles.ts for client-side upload flow
Compress images before upload
Store uploaded product images under shop-scoped folders
```

## UI/UX Rules

### Product Principles
```text
Mobile-first
Large touch targets
Card-based layouts
Low-friction flows
Clear status, loading, and error states
```

### Styling Rules
```text
Use theme variables and existing Tailwind patterns first
Prefer semantic headings and text styles already defined in globals.css
Preserve the current mobile container and bottom-nav experience
```

## Current Development Priorities
```text
Simplicity over cleverness
Farmer usability over feature density
Fast mobile interactions over visual complexity
Reuse existing helpers before adding new abstractions
Keep marketplace, shop, product, transaction, and profile flows consistent across English and Hindi
```

## Agent Rules
```text
1. Match the current implementation before introducing new architecture
2. Ask before adding libraries, major folders, or a parallel pattern that duplicates existing helpers
3. Prefer route-folder colocation for page-specific components
4. Prefer shared helpers for address, upload, auth, and API response logic
5. Update both en.json and hi.json for any new UI text
6. Preserve Firebase + Better Auth phone login flow unless explicitly asked to redesign it
7. Preserve normalized address metadata and GeoJSON support for profile/shop addresses
8. Keep marketplace and product work shop-scoped, not owner-global
9. When unsure, inspect the existing pattern in the nearest route before creating a new one
```
