<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

------------------------------------------------------------------
# 🌾 AGENT.md — Kishan Seva (Strict Tech Guide)

## 📌 Project Overview

**Kishan Seva** is a mobile-first Progressive Web App (PWA) for farmers and local sellers to manage transactions, access weather alerts, and connect via a simple marketplace.

---

# 🚨 CRITICAL RULE (READ FIRST)

## ❗ Tech Stack is FIXED (NO EXCEPTIONS)

AI agents and developers **MUST ONLY use the following technologies**:

### 🎨 UI

* Tailwind CSS
* ShadCN UI

### 🧠 State Management

* Redux Toolkit ONLY

### 🧠 Auth Management

* Better Auth (https://better-auth.com) ONLY

---

# 🌍 Internationalization (i18n) Rules — STRICT

## 📦 Library

* MUST use: next-intl (https://next-intl.dev/)
* Do NOT use any other i18n library

---

## 🎯 Goal

* Support multi-language (initially English)
* Future support:

  * Hindi
  * Gujarati

---

## 📁 Translation File Structure (STRICT)

Translations MUST be divided **module-wise**, NOT one big file.

```id="i18n1"
/messages
  /en
    common.json
    auth.json
    farmer.json
    shop.json
    weather.json
    transactions.json
```

---

## ❗ Rules

* ❌ Do NOT create a single large translation file
* ❌ Do NOT mix unrelated modules
* ✅ Keep files small and focused

---

## 📦 Module Responsibilities

### common.json

* Buttons (save, cancel, submit)
* Labels (name, phone)
* Generic UI text

### auth.json

* Login
* Signup
* OTP
* Errors

### farmer.json

* Dashboard
* Farmer-specific UI

### shop.json

* Seller/shop UI
* Product-related text

### weather.json

* Weather labels
* Alerts text

### transactions.json

* Income/expense
* Categories
* Transaction UI

---

## 🧠 Naming Convention

Use nested keys:

```json id="i18n2"
{
  "login": {
    "title": "Login",
    "submit": "Continue"
  }
}
```

---

## 🔗 Usage Rules

### Server Components

```ts id="i18n3"
import { getTranslations } from "next-intl/server";

const t = await getTranslations("auth");
```

---

### Client Components

```ts id="i18n4"
import { useTranslations } from "next-intl";

const t = useTranslations("auth");
```

---

## ❗ Important Constraints

* ALWAYS specify namespace:

```ts id="i18n5"
useTranslations("auth")
```

* ❌ Do NOT use global translations without namespace
* ❌ Do NOT hardcode text in components

---

## 🌐 Language Switching (Future)

Prepare structure for:

```id="i18n6"
/messages
  /en
  // In future use other languages, for now only en
```

---

## 🧠 Developer Rules

* Add translations when adding UI
* Never leave raw text in UI
* Reuse keys from `common` where possible
* Keep keys meaningful (no random names)

---

## 💡 Example

```json id="i18n7"
// auth.json
{
  "login": {
    "title": "Login to your account",
    "otpSent": "OTP sent to your phone"
  }
}
```

---

## 🚨 Agent Instruction

If:

* Translation structure is unclear
* New module needed

👉 ASK before creating new files

Do NOT break module structure

---


## 🔐 Authentication Rules (STRICT)

### 1. Role-Based Identity

Each user is identified by:

```ts
phone + role
```

### Allowed:

* Same phone number can register as:

  * Farmer ✅
  * Shop/Seller ✅

### Not Allowed:

* Same phone number cannot register twice with the SAME role ❌

---

### Example:

| Phone      | Role   | Allowed |
| ---------- | ------ | ------- |
| 9876543210 | Farmer | ✅       |
| 9876543210 | Shop   | ✅       |
| 9876543210 | Farmer | ❌       |

---

## 🔐 OTP Verification (MANDATORY)

### Rules:

* OTP verification is REQUIRED for ALL users:

  * Farmer ✅
  * Seller ✅

* No account should be active without verification

---

## OTP Flow

1. User enters phone number + role

2. System checks:

   * If (phone + role) exists → reject
   * Else → continue

3. Generate OTP:

```ts
6-digit code
```

4. Store in DB:

* Hashed OTP
* Expiry: 5–10 minutes

5. Verify OTP:

* If valid → create account
* Set:

```ts
isPhoneVerified = true
```

---

## Resend OTP Rules

* Cooldown: 60 seconds
* Limit retries (to prevent abuse)

---

## Database Design (Important)

User must support multiple roles with same phone:

### Option 1 (Recommended):

Separate records:

```ts
{
  phone: string,
  role: "farmer" | "seller",
  name: string,
  isPhoneVerified: boolean
}
```

👉 This keeps logic simple and scalable

---

## ❗ Important Constraints

* NEVER allow login without OTP verification
* ALWAYS check (phone + role) uniqueness
* DO NOT merge roles into single record
* DO NOT skip verification for any role

---



### 🔗 API / Server Communication

* Next.js Server Actions ONLY
  ❌ Do NOT use:
* Axios
* React Query
* SWR

---

### 📝 Forms & Validation

* React Hook Form
* Zod (for form validation)

---

### 🗄️ Database

* MongoDB

### 🧾 Validation (Database Layer)

* Zod (separate schemas for DB validation)


### 🧾 Internationalization

* [next-intl](https://next-intl.dev/) 


---

## ⚠️ If ANY other library/approach is required:

👉 The agent MUST ASK before using it
👉 Do NOT auto-implement alternatives

---

# 🏗️ Folder Structure (STRICTLY FOLLOW)

```id="struct1"
lib/
  schemas/        # Zod schemas (form-schemas.ts (forms) + schemas.ts (DB) separated logically)
  utils/          # helper utilities
  common/         # shared functions (formatters, constants, etc.)

components/
  shared/         # reusable UI components
  forms/          # form components (React Hook Form based)

app/
  home/
  (main)
    (shops)/        # seller related routes
    (farmers)/      # farmer related routes
  admin/          # admin related routes (don't creating right now)
  api/            # Follow the same rule as existing apis handing 

actions/          # server actions (ALL GET API logic)


```


---

## ❗ Rules for Structure

* Do NOT create random folders
* Do NOT move logic outside defined structure
* Keep everything modular and predictable

---

# 🧱 Architecture Principles

## 1. Server Actions First

* All mutations (create/update/delete) MUST go through:

```ts id="act1"
actions/
```

* Keep logic server-side
* Avoid unnecessary client fetching

---

## 2. Redux Usage

Use Redux Toolkit ONLY for:

* Global state (user, UI state, filters)

❌ Do NOT use Redux for:

* Form state (use React Hook Form instead)

---

## 3. Validation Strategy

### Form Layer

* Zod + React Hook Form

### Database Layer

* Separate Zod schemas
* Never trust frontend validation

---

📦 Features to Implement
1. Authentication Flow
Signup form (role selection: farmer / shop)
Login system
OTP-based phone verification
2. OTP System
Generate 6-digit OTP
Store OTP in MongoDB (hashed)
Expiry: 5–10 minutes
Resend OTP with cooldown (60 sec)
Verify OTP endpoint

(Use mock service OR Twilio-compatible structure)

👉 OTP improves security by verifying identity with a time-based code ()

---

# 📦 Data Models (Reference)

## User

```ts id="model1"
role: "farmer" | "seller"
name: string
phone: string
village?: string
```

## Transaction

```ts id="model2"
farmerId: string
type: "income" | "expense"
category: string
amount: number
date: Date
note?: string
```

## Product

```ts id="model3"
sellerId: string
name: string
price: number
description?: string
```

---

# 🔑 Feature Modules

## 👨‍🌾 Farmer

* Dashboard
* Transactions
* Weather
* Marketplace access

## 🏪 Seller

* Shop profile
* Product management

---

# 🎨 UI/UX Rules (STRICT)

* Mobile-first design
* Large touch-friendly elements
* Minimal text, use icons
* Clean card-based layout
* Highlight alerts clearly

---

# 📲 PWA Requirements

* Must support install prompt
* Must feel like native app
* Fast loading (low-end devices)

---

# ⚙️ Coding Rules

## ✅ DO:

* Use reusable components
* Keep logic clean and separated
* Use server actions properly
* Validate everything with Zod

## ❌ DO NOT:

* Add new libraries without permission
* Use client-heavy logic unnecessarily
* Break folder structure
* Mix concerns (UI + logic + DB)

---

# 🧠 Agent Behavior Rules

When working on this project:

1. Follow defined tech stack strictly

2. Reuse existing components

3. Ask before introducing:

   * New libraries
   * New architecture patterns

4. Prioritize:

   * Simplicity
   * Performance
   * Mobile usability

---

# 🚀 Development Phases

## Phase 1

* Auth
* Farmer transactions

## Phase 2

* Seller marketplace

## Phase 3

* Weather + alerts

## Phase 4

* WhatsApp + AI

---

# 💡 Core Philosophy

> Simple. Useful. Reliable.

Build for farmers with low technical literacy:

* Less clicks
* Clear UI
* Fast experience

---

# 📌 Final Instruction

If unsure about ANY implementation:
👉 ASK before proceeding
👉 Do NOT assume or improvise

---

<!-- END:nextjs-agent-rules -->
