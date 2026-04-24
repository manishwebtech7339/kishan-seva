<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

------------------------------------------------------------------
# 🌾 AGENT.md — Kisan Seva (Strict Tech Guide)

## 📌 Project Overview

**Kisan Seva** is a mobile-first Progressive Web App (PWA) for farmers and local business owners to manage transactions, access weather alerts, and run one or more shops from a single account.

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
* Better Auth is only for authentication and session management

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

* Shop management UI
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

### 1. Phone-Only Identity

Each user is identified by:

```ts
phone
```

### Allowed:

* One phone number = one user account ✅
* One user account can use farmer features ✅
* One user account can create and manage multiple shops ✅

### Not Allowed:

* Do NOT create separate farmer and seller accounts for the same phone ❌
* Do NOT ask the user to choose a role during login or signup ❌

---

### Example:

| Phone      | Account Count | Allowed |
| ---------- | ------------- | ------- |
| 9876543210 | 1             | ✅       |
| 9876543210 | 2             | ❌       |

---

## 🔐 OTP Verification (MANDATORY)

### Rules:

* OTP verification is REQUIRED for ALL users ✅
* No account should be active without phone verification
* Role-based verification logic must not exist

---

## OTP Flow

1. User taps `Get Started` or `Login`

2. User enters phone number only

3. System checks:

   * If user exists → continue login flow
   * Else → create new user after successful verification

4. Generate OTP:

```ts
6-digit code
```

5. Store in DB:

* Hashed OTP
* Expiry: 5–10 minutes

6. Verify OTP:

* If valid → create session
* Set:

```ts
isPhoneVerified = true
```

---

## Resend OTP Rules

* Cooldown: 60 seconds
* Limit retries (to prevent abuse)

---

## Onboarding Flow (STRICT)

After phone verification, the onboarding flow must be step-based and easy to follow:

1. Basic profile setup
2. Optional shop setup
3. Finish and go to home

### Step 1: Basic Profile Setup

Collect basic details such as:

* name
* email (optional)
* address
* village / locality if needed

### Step 2: Shop Setup (Optional)

* User may add the first shop during onboarding
* User may skip this step and add shops later
* One user may create multiple shops

### Start Screen Rules

* Start screen must show:
  * `Get Started`
  * `Login`
* Both flows use phone-based OTP authentication
* Do NOT show farmer/shop role cards on the start screen

---

## Database Design (Important)

The user account is the identity. Roles must not be used as separate account types.

### Recommended Structure

```ts
User {
  phone: string;
  name: string;
  email?: string;
  address?: string;
  isPhoneVerified: boolean;
}

FarmerProfile {
  userId: string;
  village?: string;
  primaryCrops?: string[];
}

Shop {
  ownerId: string;
  name: string;
  address: string;
  categories: string[];
  image?: string;
}
```

👉 This keeps authentication simple and allows one account to use all product modules

---

## ❗ Important Constraints

* NEVER allow login without OTP verification
* ALWAYS check phone uniqueness
* DO NOT store shop profile fields directly on the auth user if the user can have multiple shops
* DO NOT require a role to access the system
* DO NOT create separate accounts for farmer and seller behavior
* Multiple shops per user MUST be supported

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

* MongoDB via Mongoose ONLY

### 🧾 Validation (Database Layer)

* Mongoose schemas/models for Mongo collections

### Backend Data Access (STRICT)

* All backend APIs, route handlers, and server actions MUST use Mongoose models
* Do NOT use raw `mongodb` collection access such as `db.collection(...)` in app code
* Do NOT create separate non-Mongoose DB schemas for Mongo collections
* Better Auth adapter wiring is allowed for auth internals, but app-facing reads/writes must go through Mongoose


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
  schemas/        # Zod form/request schemas
  utils/          # helper utilities
  common/         # shared functions (formatters, constants, etc.)

db/               # Mongoose connection and Mongo schemas/models

components/
  shared/         # reusable UI components 

app/
  home/
  (main)
    (shops)/        # shop management routes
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

* Mongoose schemas/models
* Use Zod for request/form payload validation only
* Never trust frontend validation

---

📦 Features to Implement
1. Authentication Flow
Phone-only signup/login
OTP-based phone verification
Get Started + Login entry points
2. Onboarding System
Basic profile setup
Optional first shop setup
3. OTP System
Generate 6-digit OTP
Store OTP in MongoDB (hashed)
Expiry: 5–10 minutes
Resend OTP with cooldown (60 sec)
Verify OTP endpoint
4. Shop Management
Allow one user to create and manage multiple shops

(Use mock service OR Twilio-compatible structure)

👉 OTP improves security by verifying identity with a time-based code ()

---

# 📦 Data Models (Reference)

## User

```ts id="model1"
name: string
phone: string
email?: string
address?: string
isPhoneVerified: boolean
```

## FarmerProfile

```ts id="model-farmer"
userId: string
village?: string
primaryCrops?: string[]
```

## Transaction

```ts id="model2"
userId: string
shopId?: string
type: "income" | "expense"
category: string
amount: number
date: Date
note?: string
```

## Shop

```ts id="model-shop"
ownerId: string
name: string
address: string
categories: string[]
image?: string
```

## Product

```ts id="model3"
shopId: string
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

## 🏪 Shops

* Multiple shop management
* Product management

## 👤 Account

* Basic profile
* Phone-based login
* Optional farmer profile
* Optional shop ownership

---

# 🎨 UI/UX Rules (STRICT)

* Mobile-first design
* Large touch-friendly elements
* Minimal text, use icons
* Clean card-based layout
* Highlight alerts clearly

--
🎨 ShadCN Component Usage (STRICT)
🎯 Goal

Ensure UI consistency, speed, and maintainability by always using ShadCN components first.

❗ Core Rule

AI agents and developers MUST prioritize ShadCN UI components before creating anything custom.

✅ ALWAYS DO THIS FIRST

Before creating any UI:

Check if a ShadCN component already exists
Use it directly
Customize using Tailwind if needed

📚 Reference:

❌ DO NOT:
Create custom UI components if ShadCN already provides it
Rebuild inputs, buttons, modals, etc. from scratch
Introduce design inconsistencies

🧠 Component Priority Order

When building UI:

1. ShadCN component ✅
2. Extend ShadCN with Tailwind ✅
3. Create new component (ONLY if needed) ⚠️

# shadcn/ui (Ref of the shadcn ui components)

> shadcn/ui is a collection of beautifully-designed, accessible components and a code distribution platform. It is built with TypeScript, Tailwind CSS, and Radix UI primitives. It supports multiple frameworks including Next.js, Vite, Remix, Astro, and more. Open Source. Open Code. AI-Ready. It also comes with a command-line tool to install and manage components and a registry system to publish and distribute code.

## Overview

- [Introduction](https://ui.shadcn.com/docs): Core principles—Open Code, Composition, Distribution, Beautiful Defaults, and AI-Ready design.
- [CLI](https://ui.shadcn.com/docs/cli): Command-line tool for installing and managing components.
- [components.json](https://ui.shadcn.com/docs/components-json): Configuration file for customizing the CLI and component installation.
- [Theming](https://ui.shadcn.com/docs/theming): Guide to customizing colors, typography, and design tokens.
- [Changelog](https://ui.shadcn.com/docs/changelog): Release notes and version history.
- [Skills](https://ui.shadcn.com/docs/skills): Deep shadcn/ui knowledge for AI assistants like Claude Code.
- [Directory](https://ui.shadcn.com/docs/directory): Community registries built into the CLI.

## Installation

- [Next.js](https://ui.shadcn.com/docs/installation/next): Install shadcn/ui in a Next.js project.
- [Vite](https://ui.shadcn.com/docs/installation/vite): Install shadcn/ui in a Vite project.
- [Remix](https://ui.shadcn.com/docs/installation/remix): Install shadcn/ui in a Remix project.
- [Astro](https://ui.shadcn.com/docs/installation/astro): Install shadcn/ui in an Astro project.
- [Laravel](https://ui.shadcn.com/docs/installation/laravel): Install shadcn/ui in a Laravel project.
- [Gatsby](https://ui.shadcn.com/docs/installation/gatsby): Install shadcn/ui in a Gatsby project.
- [React Router](https://ui.shadcn.com/docs/installation/react-router): Install shadcn/ui in a React Router project.
- [TanStack Router](https://ui.shadcn.com/docs/installation/tanstack-router): Install shadcn/ui in a TanStack Router project.
- [TanStack Start](https://ui.shadcn.com/docs/installation/tanstack): Install shadcn/ui in a TanStack Start project.
- [Manual Installation](https://ui.shadcn.com/docs/installation/manual): Manually install shadcn/ui without the CLI.

## Components

### Form & Input

- [Field](https://ui.shadcn.com/docs/components/field): Field component for form inputs with labels and error messages.
- [Button](https://ui.shadcn.com/docs/components/button): Button component with multiple variants.
- [Button Group](https://ui.shadcn.com/docs/components/button-group): Group multiple buttons together.
- [Input](https://ui.shadcn.com/docs/components/input): Text input component.
- [Input Group](https://ui.shadcn.com/docs/components/input-group): Input component with prefix and suffix addons.
- [Input OTP](https://ui.shadcn.com/docs/components/input-otp): One-time password input component.
- [Textarea](https://ui.shadcn.com/docs/components/textarea): Multi-line text input component.
- [Checkbox](https://ui.shadcn.com/docs/components/checkbox): Checkbox input component.
- [Radio Group](https://ui.shadcn.com/docs/components/radio-group): Radio button group component.
- [Select](https://ui.shadcn.com/docs/components/select): Select dropdown component.
- [Native Select](https://ui.shadcn.com/docs/components/native-select): Styled native HTML select element.
- [Switch](https://ui.shadcn.com/docs/components/switch): Toggle switch component.
- [Slider](https://ui.shadcn.com/docs/components/slider): Slider input component.
- [Calendar](https://ui.shadcn.com/docs/components/calendar): Calendar component for date selection.
- [Date Picker](https://ui.shadcn.com/docs/components/date-picker): Date picker component combining input and calendar.
- [Combobox](https://ui.shadcn.com/docs/components/combobox): Searchable select component with autocomplete.
- [Label](https://ui.shadcn.com/docs/components/label): Form label component.

### Layout & Navigation

- [Accordion](https://ui.shadcn.com/docs/components/accordion): Collapsible accordion component.
- [Breadcrumb](https://ui.shadcn.com/docs/components/breadcrumb): Breadcrumb navigation component.
- [Navigation Menu](https://ui.shadcn.com/docs/components/navigation-menu): Accessible navigation menu with dropdowns.
- [Sidebar](https://ui.shadcn.com/docs/components/sidebar): Collapsible sidebar component for app layouts.
- [Tabs](https://ui.shadcn.com/docs/components/tabs): Tabbed interface component.
- [Separator](https://ui.shadcn.com/docs/components/separator): Visual divider between content sections.
- [Scroll Area](https://ui.shadcn.com/docs/components/scroll-area): Custom scrollable area with styled scrollbars.
- [Resizable](https://ui.shadcn.com/docs/components/resizable): Resizable panel layout component.

### Overlays & Dialogs

- [Dialog](https://ui.shadcn.com/docs/components/dialog): Modal dialog component.
- [Alert Dialog](https://ui.shadcn.com/docs/components/alert-dialog): Alert dialog for confirmation prompts.
- [Sheet](https://ui.shadcn.com/docs/components/sheet): Slide-out panel component (drawer).
- [Drawer](https://ui.shadcn.com/docs/components/drawer): Mobile-friendly drawer component using Vaul.
- [Popover](https://ui.shadcn.com/docs/components/popover): Floating popover component.
- [Tooltip](https://ui.shadcn.com/docs/components/tooltip): Tooltip component for additional context.
- [Hover Card](https://ui.shadcn.com/docs/components/hover-card): Card that appears on hover.
- [Context Menu](https://ui.shadcn.com/docs/components/context-menu): Right-click context menu.
- [Dropdown Menu](https://ui.shadcn.com/docs/components/dropdown-menu): Dropdown menu component.
- [Menubar](https://ui.shadcn.com/docs/components/menubar): Horizontal menubar component.
- [Command](https://ui.shadcn.com/docs/components/command): Command palette component (cmdk).

### Feedback & Status

- [Alert](https://ui.shadcn.com/docs/components/alert): Alert component for messages and notifications.
- [Toast](https://ui.shadcn.com/docs/components/toast): Toast notification component using Sonner.
- [Sonner](https://ui.shadcn.com/docs/components/sonner): Opinionated toast component for React.
- [Progress](https://ui.shadcn.com/docs/components/progress): Progress bar component.
- [Spinner](https://ui.shadcn.com/docs/components/spinner): Loading spinner component.
- [Skeleton](https://ui.shadcn.com/docs/components/skeleton): Skeleton loading placeholder.
- [Badge](https://ui.shadcn.com/docs/components/badge): Badge component for labels and status indicators.
- [Empty](https://ui.shadcn.com/docs/components/empty): Empty state component for no data scenarios.

### Display & Media

- [Avatar](https://ui.shadcn.com/docs/components/avatar): Avatar component for user profiles.
- [Card](https://ui.shadcn.com/docs/components/card): Card container component.
- [Table](https://ui.shadcn.com/docs/components/table): Table component for displaying data.
- [Data Table](https://ui.shadcn.com/docs/components/data-table): Advanced data table with sorting, filtering, and pagination.
- [Chart](https://ui.shadcn.com/docs/components/chart): Chart components using Recharts.
- [Carousel](https://ui.shadcn.com/docs/components/carousel): Carousel component using Embla Carousel.
- [Aspect Ratio](https://ui.shadcn.com/docs/components/aspect-ratio): Container that maintains aspect ratio.
- [Typography](https://ui.shadcn.com/docs/components/typography): Typography styles and components.
- [Item](https://ui.shadcn.com/docs/components/item): Generic item component for lists and menus.
- [Kbd](https://ui.shadcn.com/docs/components/kbd): Keyboard shortcut display component.

### Misc

- [Collapsible](https://ui.shadcn.com/docs/components/collapsible): Collapsible container component.
- [Toggle](https://ui.shadcn.com/docs/components/toggle): Toggle button component.
- [Toggle Group](https://ui.shadcn.com/docs/components/toggle-group): Group of toggle buttons.
- [Pagination](https://ui.shadcn.com/docs/components/pagination): Pagination component for lists and tables.
- [Direction](https://ui.shadcn.com/docs/components/direction): Text direction provider for RTL support.

## Dark Mode

- [Dark Mode](https://ui.shadcn.com/docs/dark-mode): Overview of dark mode implementation.
- [Dark Mode - Next.js](https://ui.shadcn.com/docs/dark-mode/next): Dark mode setup for Next.js.
- [Dark Mode - Vite](https://ui.shadcn.com/docs/dark-mode/vite): Dark mode setup for Vite.
- [Dark Mode - Astro](https://ui.shadcn.com/docs/dark-mode/astro): Dark mode setup for Astro.
- [Dark Mode - Remix](https://ui.shadcn.com/docs/dark-mode/remix): Dark mode setup for Remix.

## RTL

- [RTL](https://ui.shadcn.com/docs/rtl): Overview of right-to-left language support.
- [RTL - Next.js](https://ui.shadcn.com/docs/rtl/next): RTL setup for Next.js.
- [RTL - Vite](https://ui.shadcn.com/docs/rtl/vite): RTL setup for Vite.
- [RTL - TanStack Start](https://ui.shadcn.com/docs/rtl/start): RTL setup for TanStack Start.

## Forms

- [Forms Overview](https://ui.shadcn.com/docs/forms): Guide to building forms with shadcn/ui.
- [React Hook Form](https://ui.shadcn.com/docs/forms/react-hook-form): Using shadcn/ui with React Hook Form.
- [TanStack Form](https://ui.shadcn.com/docs/forms/tanstack-form): Using shadcn/ui with TanStack Form.
- [Forms - Next.js](https://ui.shadcn.com/docs/forms/next): Building forms in Next.js with Server Actions.

## Advanced

- [Monorepo](https://ui.shadcn.com/docs/monorepo): Using shadcn/ui in a monorepo setup.
- [React 19](https://ui.shadcn.com/docs/react-19): React 19 support and migration guide.
- [Tailwind CSS v4](https://ui.shadcn.com/docs/tailwind-v4): Tailwind CSS v4 support and setup.
- [JavaScript](https://ui.shadcn.com/docs/javascript): Using shadcn/ui with JavaScript (no TypeScript).
- [Figma](https://ui.shadcn.com/docs/figma): Figma design resources.
- [v0](https://ui.shadcn.com/docs/v0): Generating UI with v0 by Vercel.

## MCP Server

- [MCP Server](https://ui.shadcn.com/docs/mcp): Model Context Protocol server for AI integrations. Allows AI assistants to browse, search, and install components from registries using natural language. Works with Claude Code, Cursor, VS Code (GitHub Copilot), Codex and more.

## Registry

- [Registry Overview](https://ui.shadcn.com/docs/registry): Creating and publishing your own component registry.
- [Getting Started](https://ui.shadcn.com/docs/registry/getting-started): Set up your own registry.
- [Examples](https://ui.shadcn.com/docs/registry/examples): Example registries.
- [FAQ](https://ui.shadcn.com/docs/registry/faq): Common questions about registries.
- [Authentication](https://ui.shadcn.com/docs/registry/authentication): Adding authentication to your registry.
- [Registry MCP](https://ui.shadcn.com/docs/registry/mcp): MCP integration for registries.
- [Namespaces](https://ui.shadcn.com/docs/registry/namespace): Using multiple registries with namespace support.
- [Add a Registry](https://ui.shadcn.com/docs/registry/registry-index): Open source registry index and how to submit yours.
- [Open in v0](https://ui.shadcn.com/docs/registry/open-in-v0): Integrating your registry with Open in v0.
- [registry.json](https://ui.shadcn.com/docs/registry/registry-json): `registry.json` schema for your own registry.
- [registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json): `registry-item.json` specification for registry items.

### Registry Schemas

- [Registry Schema](https://ui.shadcn.com/schema/registry.json): JSON Schema for registry index files. Defines the structure for a collection of components, hooks, pages, etc. Requires name, homepage, and items array.
- [Registry Item Schema](https://ui.shadcn.com/schema/registry-item.json): JSON Schema for individual registry items. Defines components, hooks, themes, and other distributable code with properties for dependencies, files, Tailwind config, CSS variables, and more.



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

5. Keep code and migrations clear:

   * Refactor in understandable steps
   * Remove obsolete role-based code when replacing it
   * Do NOT keep dead code only for history
   * Keep naming aligned with the new phone-only account model

---

# 🚀 Development Phases

## Phase 1

* Auth
* Unified onboarding
* Farmer transactions

## Phase 2

* Multi-shop management
* Shop marketplace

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
