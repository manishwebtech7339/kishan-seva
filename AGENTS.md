🌾 AGENT.md — Kisan Seva (Final Unified Guide)
📌 Project Overview
Kisan Seva is a mobile-first Progressive Web App (PWA) for farmers and local business owners to manage transactions, access weather alerts, and run one or more shops from a single unified account.

🚨 CRITICAL RULES (READ FIRST)
❗ Tech Stack is FIXED (NO EXCEPTIONS)
text
🎨 UI: Tailwind CSS + ShadCN UI ONLY
🧠 State: Redux Toolkit ONLY  
🧠 Auth: Better Auth ONLY (https://better-auth.com)
🌍 i18n: next-intl ONLY (https://next-intl.dev/)
📝 Forms: React Hook Form + Zod
🗄️ DB: MongoDB + Mongoose ONLY
🔗 API: Next.js Route Handlers ONLY
❌ NEVER USE:

Axios, React Query, SWR

Raw MongoDB collection access

Any other i18n/auth/state libraries

🔐 Authentication Rules (STRICT)
Phone-Only Identity
text
✅ One phone = ONE user account
✅ One account = Farmer + Multiple Shops
❌ NO separate farmer/seller accounts
❌ NO role selection during signup/login
OTP Flow (MANDATORY)
text
1. Enter phone only
2. Generate 6-digit OTP (5-10 min expiry)
3. Store hashed OTP in MongoDB
4. Verify → create session + isPhoneVerified=true
5. Resend cooldown: 60 seconds
Start Screen
text
Get Started | Login
↓ (same OTP flow)
Onboarding → Home
👤 Data Models (FINAL)
User
ts
{
  phone: string (unique),
  name: string,
  email?: string,
  address?: string,
  isPhoneVerified: boolean
}
Shop
ts
{
  ownerId: string,
  name: string,
  address: string,
  categories: string[],
  image?: string
}
Transaction (UPDATED)
ts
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
Notes: reference = optional customer/supplier/partner info

🌍 Internationalization (STRICT)
File Structure
text
/messages/en/
  ├── common.json      # Buttons, labels
  ├── auth.json        # Login, OTP, errors
  ├── farmer.json      # Dashboard, farmer UI
  ├── shop.json        # Shop management
  ├── transactions.json # Income/expense UI
  └── weather.json     # Weather alerts
Usage Rules
ts
// Server
const t = await getTranslations("auth");

// Client  
const t = useTranslations("auth");
❌ NEVER: Hardcode text, use global translations, create giant files

📁 Folder Structure (MANDATORY)
text
lib/
  ├── schemas/     # Zod schemas
  ├── utils/       # Helpers
  └── common/      # Constants, formatters

db/                # Mongoose models + connection

components/
  ├── shared/      # App-specific reusables
  └── ui/          # ShadCN components

app/
  ├── (main)/
  │   ├── (shops)/
  │   └── (farmers)/
  └── api/         # Route handlers for ALL mutations
🎨 UI/UX Rules
Mobile-First Design
Large touch targets

Card-based layout

Minimal text + icons

Clear alerts/highlights

ShadCN Priority (STRICT)
text
1. ✅ Use ShadCN component first
2. ✅ Extend with Tailwind
3. ⚠️  Custom (ONLY if needed)
Available ShadCN: Button, InputOTP, Card, Dialog, Toast, Table, etc.

🏗️ Architecture Principles
1. API Routes + Server Pages
text
✅ ALL mutations → app/api/
✅ Initial data reads → server pages/server components
✅ Server-side logic heavy
❌ Client-heavy fetching for first load
2. Redux Usage
text
✅ Global: user, UI state, filters
❌ Forms → React Hook Form
3. Validation Layers
text
📝 Forms: Zod + React Hook Form
🧩 Reuse common schema helpers before making custom field schemas
🗄️ DB: Mongoose schemas
🔒 Never trust frontend
🚀 Onboarding Flow
text
1. Phone → OTP → Verify
2. Basic Profile (name, email?, address)
3. Optional: Add First Shop
4. → Home Dashboard
Key: User can skip shop setup, add later

📦 Feature Phases (MVP Order)
Phase 1: Core Auth + Transactions
text
✅ Phone OTP auth
✅ Unified onboarding  
✅ Personal transactions (w/ reference)
Phase 2: Shops
text
✅ Multi-shop management
✅ Shop transactions
✅ Basic products
Phase 3: Farmer Features
text
✅ Weather alerts
✅ Farmer dashboard
Phase 4: Advanced
text
✅ WhatsApp integration
✅ AI features
📲 PWA Requirements
Install prompt

Native app feel

Optimized for low-end devices

Fast loading

⚙️ Coding Rules
✅ MUST DO
text
- Add translations for ALL UI text
- Use ShadCN components first
- API routes for mutations
- Zod + Mongoose validation
- Mobile-first responsive
- Reuse components
❌ NEVER DO
text
- Add new libraries (ASK first)
- Hardcode text
- Client-side heavy logic
- Break folder structure
- Raw MongoDB access
- Role-based accounts
💡 Core Philosophy
text
Simple > Smart
Usable > Perfect
Fast > Fancy

Built for farmers:
- Less clicks
- Clear icons  
- Big buttons
- Works offline
🧠 Agent Rules
text
1. Follow tech stack RELIGIOUSLY
2. ASK before:
   - New libraries
   - New folders
   - Breaking structure
3. PRIORITIZE:
   - Simplicity
   - Mobile performance
   - Farmer usability
4. Preferred flow:
   - POST/PUT/DELETE via app/api route handlers
   - GET data in server pages/components when possible
   - Forms should build from common schema helpers first
5. When unsure → ASK
