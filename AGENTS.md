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

* Better auth https://better-auth.com ONLY
🔐 Verification Logic
Farmer:
Can signup WITHOUT phone verification
isPhoneVerified = false by default
Can use basic features without verification
MUST verify phone when accessing restricted features:
payments
selling products
WhatsApp notifications
Shop:
MUST verify phone number using OTP during signup
Account should NOT activate until verified
isPhoneVerified = true required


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
