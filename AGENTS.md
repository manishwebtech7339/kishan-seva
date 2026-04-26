🌾 AGENT.md — Kisan Seva (Lite Version)
📌 Core Idea

Mobile-first PWA for farmers + shop owners
One account → everything

🚨 STRICT RULES
Tech Stack (NO CHANGE)
UI → Tailwind + ShadCN
State → Redux Toolkit
Auth → Better Auth
i18n → next-intl
Forms → React Hook Form + Zod
DB → MongoDB + Mongoose
API → Server Actions ONLY

❌ No Axios / React Query / SWR
❌ No extra libraries without asking

🔐 Auth Rules
Phone = identity
OTP required always
No roles (farmer/shop same account)

Flow:

Enter phone
OTP verify
Create or login
👤 User Model
User {
  phone: string
  name: string
  email?: string
  address?: string
  isPhoneVerified: boolean
}
🏪 Shop Model
Shop {
  ownerId: string
  name: string
  address: string
  categories: string[]
  image?: string
}
💸 Transaction Model (UPDATED)
Transaction {
  userId: string
  shopId?: string
  scope: "personal" | "shop"

  type: "income" | "expense"
  category: string
  amount: number
  date: Date
  note?: string

  reference?: {
    name: string
    phone?: string
  }
}
Notes:
reference = optional
Used for:
partner
customer
supplier
No separate customer system (keep simple)
🌍 i18n Rules

Structure:

/messages/en/
  common.json
  auth.json
  farmer.json
  shop.json
  transactions.json

Rules:

Always use namespace
No hardcoded text
Keep files small

Usage:

useTranslations("transactions")
📁 Folder Structure
lib/
  schemas/
  utils/
  common/

db/

components/
  shared/
  ui/ (Shadcn)

app/
  (main) 
  api/

actions/

❌ No random folders

⚙️ Architecture
Server First
All logic → server actions
Redux

Use only for:

global state

Not for:

forms
🧾 Validation
Zod → forms
Mongoose → DB

Never trust frontend

📦 Features (MVP)
Phone auth (OTP)
Profile onboarding
Transactions (with reference)
Multi-shop
🎨 UI Rules
Mobile first
Big buttons
Less text
Use ShadCN always

Priority:

ShadCN
Tailwind extend
Custom (last)
📲 PWA
Installable
Fast
Low-end device friendly
❌ DO NOT
Add new libs
Create complex systems early
Split transactions into multiple models
Add roles
✅ DO
Keep simple
Optimize for farmers
Use reusable components
Add translations always
💡 Philosophy

Simple > Smart
Usable > Perfect