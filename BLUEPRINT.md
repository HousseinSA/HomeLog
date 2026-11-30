# HomeLog / TenantCare — Project Blueprint

## 1. Project Identity

| Field | Detail |
|---|---|
| Dev Name | HomeLog |
| Brand Name | TenantCare |
| Type | Cross-platform mobile MVP |
| Primary Platform | Android (iOS + Web secondary) |
| Timeline | 8-week build |
| Purpose | Shared digital property passport linking tenants ↔ landlords |

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK (React Native + TypeScript) |
| Routing | Expo Router (file-based) |
| Backend | Supabase (Postgres + Auth + Storage + Realtime) |
| Local DB | expo-sqlite (offline queue) |
| Network Detection | @react-native-community/netinfo |
| Image Storage | Supabase Storage bucket (`issue-photos`) |
| Localization | i18n (en / fr / ar) |
| Deployment | EAS Build (.apk) + Vercel showcase page |

---

## 3. App Architecture

### Route Groups (Expo Router)

```
src/app/
├── (auth)/
│   ├── login.tsx
│   └── register.tsx
├── (tabs)/
│   ├── dashboard/
│   │   └── index.tsx        # Role-switching home view
│   ├── issues/
│   │   ├── index.tsx        # Issue list
│   │   └── [id].tsx         # Issue detail + status
│   ├── ledger/
│   │   └── index.tsx        # Rent & utility log
│   └── settings/
│       └── index.tsx        # Profile, language, demo mode
└── index.tsx                # Entry/splash + session redirect
```

### Supporting Lib Structure

```
src/
├── lib/
│   ├── supabase.ts          # Supabase client init
│   ├── db.ts                # SQLite init + outbox helpers
│   └── sync.ts              # Offline sync worker
├── hooks/
│   ├── useSession.ts        # Auth session state
│   ├── useRole.ts           # Active role (tenant/landlord)
│   └── useNetInfo.ts        # Connectivity watcher
├── i18n/
│   ├── en.json
│   ├── fr.json
│   └── ar.json
└── components/
    ├── RoleToggle.tsx
    ├── IssueCard.tsx
    ├── LedgerRow.tsx
    └── OfflineBanner.tsx
```

### Role Architecture

- Single account, two views: **Tenant** and **Landlord**
- Role stored in `profiles.active_role`, switchable at runtime
- UI adapts based on active role — no separate accounts needed
- Ideal for dual-role property owners and recruiter demos

---

## 4. Database Schema (Supabase PostgreSQL)

### Table Overview

| Table | Purpose |
|---|---|
| `profiles` | User identity + active role + language preference |
| `properties` | Landlord-owned units with address/metadata |
| `tenancies` | Tenant ↔ Property pairing with lease dates + rent |
| `issues` | Maintenance tickets with photos, category, status |
| `ledger_entries` | Rent/utility entries with due dates + payment status |

### Entity Relationships

```
profiles (landlord) ──< properties ──< tenancies >── profiles (tenant)
                                  |
                                  ├──< issues
                                  └──< tenancies ──< ledger_entries
```

### SQL Definitions

```sql
-- 1. User Profiles & Role Preferences
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  active_role text not null default 'tenant' check (active_role in ('tenant', 'landlord')),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'fr', 'ar')),
  created_at timestamptz not null default now()
);

-- 2. Properties & Units
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  address text not null,
  unit_number text,
  created_at timestamptz not null default now()
);

-- 3. Active Tenancy Links (Tenant <-> Property Pairing)
create table public.tenancies (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tenant_id uuid not null references public.profiles(id) on delete cascade,
  monthly_rent numeric(10, 2) not null,
  lease_start date not null,
  lease_end date,
  status text not null default 'active' check (status in ('active', 'ended')),
  created_at timestamptz not null default now()
);

-- 4. Maintenance & Issue Tickets
create table public.issues (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reported_by uuid not null references public.profiles(id),
  title text not null,
  description text,
  category text not null check (category in ('plumbing', 'electrical', 'appliance', 'structural', 'other')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  photo_urls text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Rent & Utility Ledger
create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  tenancy_id uuid not null references public.tenancies(id) on delete cascade,
  entry_type text not null check (entry_type in ('rent', 'electricity', 'water', 'maintenance', 'other')),
  amount numeric(10, 2) not null,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'overdue')),
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);
```

---

## 5. Row Level Security (RLS)

| Table | Tenant Access | Landlord Access |
|---|---|---|
| `profiles` | Own row only (read + update) | Own row only (read + update) |
| `properties` | SELECT via active tenancy | Full CRUD (`landlord_id = auth.uid()`) |
| `tenancies` | SELECT own (`tenant_id = auth.uid()`) | Full CRUD |
| `issues` | INSERT + SELECT (linked property) | Full CRUD + status updates |
| `ledger_entries` | SELECT (linked tenancy) | INSERT + mark as paid |

### Key RLS Policies (pseudo-SQL)

```sql
-- profiles: own row only
auth.uid() = id

-- properties: tenant read via tenancy
exists (
  select 1 from tenancies
  where tenancies.property_id = properties.id
  and tenancies.tenant_id = auth.uid()
  and tenancies.status = 'active'
)

-- issues: status update restricted to landlord
-- tenant can cancel own issue while status = 'open'
```

---

## 6. Core Features

### 6.1 Auth & Role-Switching Dashboard

- Supabase Auth (email + password)
- On login → upsert `profiles` row
- `profiles.active_role` toggle: `tenant` ↔ `landlord`
- Dashboard renders different cards/CTAs per active role

**Tenant Dashboard shows:**
- Current property + lease dates
- Open issues count
- Upcoming ledger payments

**Landlord Dashboard shows:**
- All properties + active tenancies
- Pending issue tickets
- Overdue ledger entries

---

### 6.2 Digital Property Passport

- Property metadata: title, address, unit number
- Lease dates from `tenancies` (start, end, monthly rent, status)
- Linked tenant + landlord profile cards
- Property rules / documents (text or URL fields)

---

### 6.3 Maintenance & Issue Reporting (Offline-First)

**Tenant flow:**
1. Tap "Report Issue" → camera/gallery picker
2. Fill: title, category, description, urgency
3. Submit → compressed image + form saved to SQLite `outbox`

**Sync flow (triggered by NetInfo online event):**
```
[SQLite outbox row]
      ↓
[Upload local_image_uri → Supabase Storage (issue-photos)]
      ↓
[Replace URI with public Storage URL]
      ↓
[INSERT into issues table (Supabase)]
      ↓
[outbox.sync_status = 'synced']
      ↓
[Realtime pushes update to landlord client]
```

**SQLite outbox schema:**
```sql
create table outbox (
  id integer primary key autoincrement,
  table_name text not null,
  payload text not null,       -- JSON stringified row
  local_image_uri text,
  sync_status text not null default 'pending'  -- pending | synced | failed
);
```

**Issue status flow:**
```
open → in_progress → resolved
```

- Realtime subscription on `issues` table → live status badge updates
- Tenant can cancel own issue while `status = 'open'`

---

### 6.4 Rent & Utility Ledger

- Entry types: `rent`, `electricity`, `water`, `maintenance`, `other`
- Landlord creates entries with amount + due date
- Status flow: `pending` → `paid` (landlord marks) / `overdue` (auto or manual)
- Both parties share the same ledger view for the tenancy
- Realtime subscription on `ledger_entries`

---

### 6.5 Trilingual Localization & Settings

| Setting | Options |
|---|---|
| Language | English (`en`), French (`fr`), Arabic (`ar`) |
| RTL Support | Required for Arabic |
| Storage | `profiles.preferred_language` (persisted to Supabase) |
| Demo Mode | Seeds fake property/issue/ledger data for demos |

**Settings screen controls:**
- Edit profile (name, phone)
- Switch active role
- Change language
- Toggle demo mode
- Sign out

---

## 7. Offline-First Architecture Summary

```
┌─────────────────────────────────────────────┐
│                  Device                      │
│                                              │
│  Camera → Compress → SQLite outbox           │
│                          │                   │
│              NetInfo detects online          │
│                          │                   │
│              Sync Worker runs                │
│                          │                   │
└──────────────────────────┼───────────────────┘
                           ↓
              ┌────────────────────────┐
              │       Supabase         │
              │                        │
              │  Storage (photos)      │
              │  Postgres (issues)     │
              │  Realtime (broadcast)  │
              └────────────────────────┘
                           ↓
              All subscribed clients update live
```

---

## 8. Realtime Subscriptions

| Table | Subscribed By | Event |
|---|---|---|
| `issues` | Tenant + Landlord | INSERT, UPDATE (status changes) |
| `ledger_entries` | Tenant + Landlord | INSERT, UPDATE (paid_at, status) |

---

## 9. Deployment & Portfolio

| Target | Method |
|---|---|
| Android | EAS Build → internal preview `.apk` |
| Showcase | Vercel-hosted landing page |
| Demo | Walkthrough video + test credentials on showcase page |
| Demo Mode | In-app toggle to seed fake data (no real account needed) |

---

## 10. Immediate Next Steps (Dev Order)

1. `src/lib/supabase.ts` — Supabase client init
2. `src/lib/db.ts` — SQLite init + outbox table creation
3. `src/app/index.tsx` — Session check → redirect to `(auth)/login` or `(tabs)/dashboard`
4. `src/app/(auth)/login.tsx` + `register.tsx` — Auth screens
5. `src/i18n/` — en/fr/ar translation files + i18n provider
6. `src/app/(tabs)/dashboard/index.tsx` — Role-aware dashboard
7. `src/app/(tabs)/issues/` — Issue list + report form (offline-first)
8. `src/lib/sync.ts` — Outbox sync worker
9. `src/app/(tabs)/ledger/index.tsx` — Ledger view
10. `src/app/(tabs)/settings/index.tsx` — Profile + language + demo mode
