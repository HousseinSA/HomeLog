# HomeLog / TenantCare — Project Blueprint

## Project at a glance

| Item | Plan |
| --- | --- |
| Development name | HomeLog |
| Brand name | TenantCare |
| Product | Cross-platform mobile MVP with a web companion |
| Primary platform | Android; iOS and web are secondary |
| Target timeline | 8 weeks |
| Purpose | Shared digital property passport connecting tenants and landlords |

## Product goals

- Give tenants and landlords a shared place for property details, maintenance issues, inspections, and rent/utility records.
- Support one account with tenant and landlord views, switchable without signing out.
- Keep issue reporting usable offline and synchronize it when connectivity returns.
- Support English, French, and Arabic, including RTL layout for Arabic.
- Provide a recruiter-friendly demo and a public project showcase.

---

## 1. Architecture and technology

### MVP foundation

| Layer | Technology / approach |
| --- | --- |
| Mobile app | Expo SDK, React Native, TypeScript |
| Navigation | Expo Router, file-based routing |
| Backend | Supabase: Postgres, Auth, Storage, Realtime |
| Offline database | `expo-sqlite` outbox |
| Connectivity | `@react-native-community/netinfo` |
| Image storage | Supabase Storage; `issue-photos` bucket |
| Localization | i18n dictionaries for English, French, and Arabic |
| Android release | EAS Build, internal preview APK |
| Showcase | Vercel-hosted landing page |

### Initial mobile project structure

```
src/app/
├── (auth)/
│   ├── login.tsx
│   └── register.tsx
├── (landlord)/
│   ├── index.tsx             # Landlord dashboard
│   ├── properties.tsx        # Property list + add
│   ├── logs.tsx              # Maintenance logs
│   └── profile.tsx           # Landlord profile
├── (tenant)/
│   ├── index.tsx             # Tenant home
│   ├── logs.tsx              # Tenant maintenance logs
│   └── profile.tsx           # Tenant profile
└── index.tsx                 # Session check and redirect

src/
├── lib/
│   ├── supabase.ts           # Supabase client
│   ├── db.ts                 # SQLite and outbox helpers
│   └── sync.ts               # Offline sync worker
├── hooks/
│   ├── useSession.ts
│   ├── useRole.ts
│   └── useNetInfo.ts
├── i18n/
│   ├── en.json
│   ├── fr.json
│   └── ar.json
├── components/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   └── StatusBadge.tsx
├── context/
│   └── AuthContext.tsx
└── types/
    └── index.ts
```

### Role model

- One account can use both **Tenant** and **Landlord** views.
- Role stored in `profiles.role`; chosen at registration.
- Root `index.tsx` redirects to `/(landlord)` or `/(tenant)` based on role.

---

## 2. Database schema

### Tables

| Table | Key fields |
| --- | --- |
| `profiles` | `id` (UUID linked to `auth.users`), `full_name`, `phone` not null (Mauritanian format: `+222 XXXX XXXX`), `role` (`landlord` or `tenant`), `created_at` |
| `properties` | `id`, `landlord_id`, `name` (e.g. "Apt 2A"), `address`, `monthly_rent`, `status` (`vacant` or `occupied`), `created_at` |
| `leases` | `id`, `property_id`, nullable `tenant_id`, `tenant_name`, `tenant_phone`, unique six-character `invite_code`, `start_date`, `active` |
| `rent_payments` | `id`, `lease_id`, `property_id`, `month_label` (e.g. `2026-12`), `amount`, `status` (`paid`, `pending`, `overdue`), `payment_method` (cash, transfer, mobile money), `note`, `paid_at` |
| `maintenance_logs` | `id`, `property_id`, `lease_id`, `created_by`, `title`, `category` (`plumbing`, `electrical`, `appliance`, `general`), `description`, `status` (`open`, `in_progress`, `resolved`), `created_at` |

The nullable `tenant_id` allows a landlord to add tenant details before the tenant signs up.

### Relationships

```
profiles (landlord) ──< properties ──< leases >── profiles (tenant)
                                  ├──< rent_payments
                                  └──< maintenance_logs
```

### Starter SQL

```sql
-- 1. Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  role text not null default 'tenant' check (role in ('tenant', 'landlord')),
  created_at timestamptz not null default now()
);

-- 2. Properties
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  address text not null,
  monthly_rent numeric(10, 2),
  status text not null default 'vacant' check (status in ('vacant', 'occupied')),
  created_at timestamptz not null default now()
);

-- 3. Leases
create table public.leases (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tenant_id uuid references public.profiles(id),
  tenant_name text,
  tenant_phone text,
  invite_code text unique not null,
  start_date date not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Rent payments
create table public.rent_payments (
  id uuid primary key default gen_random_uuid(),
  lease_id uuid not null references public.leases(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  month_label text not null,
  amount numeric(10, 2) not null,
  status text not null default 'pending' check (status in ('paid', 'pending', 'overdue')),
  payment_method text check (payment_method in ('cash', 'transfer', 'mobile_money')),
  note text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Maintenance logs
create table public.maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  lease_id uuid references public.leases(id),
  created_by uuid not null references public.profiles(id),
  title text not null,
  category text not null check (category in ('plumbing', 'electrical', 'appliance', 'general')),
  description text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);
```

---

## 3. Row Level Security (RLS)

| Table | Tenant access | Landlord access |
| --- | --- | --- |
| `profiles` | Read/update own row | Read/update own row |
| `properties` | Select through an active lease | Full CRUD on owned properties (`landlord_id = auth.uid()`) |
| `leases` | Select own lease (`tenant_id = auth.uid()`) | Full CRUD |
| `rent_payments` | Select own payments | Full CRUD |
| `maintenance_logs` | Insert and select for linked property | Full CRUD and status updates |

---

## 4. Offline sync

### SQLite outbox

```sql
create table outbox (
  id integer primary key autoincrement,
  table_name text not null,
  payload text not null,
  local_image_uri text,
  sync_status text not null default 'pending'
);
```

### Sync sequence

```
Device: save issue locally → NetInfo detects connectivity
  → sync worker uploads image → upserts row in Supabase
  → marks outbox item synced → Realtime updates subscribed clients
```

---

## 5. Working steps

### Step 1 — Set up Git and the project folders ✅

- Work on the `dev` branch. `.gitignore` excludes `.env`, `node_modules/`, and `.expo/`.
- Created `src/types/`, `src/lib/`, `src/components/`, `src/context/`.
- Route groups: `(auth)/`, `(landlord)/`, `(tenant)/`.

### Step 2 — Set up Supabase and define the database ✅

- Run the starter SQL above in the Supabase SQL editor.
- Enable RLS on all tables and add policies per the table above.
- Create the `issue-photos` Storage bucket (public).
- Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to `.env`.

### Step 3 — Build authentication and role-based routing ✅

1. Connect Supabase in `src/lib/supabase.ts`.
2. Build Register and Login screens. New users choose Landlord or Tenant; save role to `profiles`.
3. Root `index.tsx`: signed out → `/(auth)/login`; landlord → `/(landlord)`; tenant → `/(tenant)`.
4. Test on Expo Go before continuing.

### Step 4 — Complete the landlord workflow

1. **Properties:** List units with Vacant/Occupied badges; Add Property form.
2. **Lease setup:** Manual tenant assignment (name, phone, start date); generate six-character `invite_code`; copy/share controls.
3. **Rent tracking:** Add monthly rent entries; change status Pending → Paid; capture payment method and note.
4. **Maintenance logs:** Create logs; update status Open → In Progress → Resolved.
5. **Dashboard:** Total Units, Occupied Units, Rent Collected This Month, Open Issues.

### Step 5 — Build the tenant workflow

1. **Link Home:** Invite-code field → find matching lease → set `tenant_id = currentUser.id`.
2. **My Home (`/(tenant)/index.tsx`):** Property details, monthly rent, recent payment status.
3. **Tenant Logs (`/(tenant)/logs.tsx`):** Maintenance logs for linked property; Report Issue action.

### Step 6 — Security, polish, test, and merge

1. Enable RLS: landlords access only their own data; tenants access only their linked lease/property.
2. Polish: loading indicators, empty states, form validation, error alertffs.
3. Test both roles on Expo Go.
4. Merge `dev` into `main`.
