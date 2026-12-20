create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  phone text,
  account_status text not null default 'active' check (account_status in ('active','deactivated','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('customer','vendor','agent','admin')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table public.vendor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null,
  description text,
  contact_phone text,
  contact_email text,
  verification_status text not null default 'pending' check (verification_status in ('pending','approved','rejected','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vendor_bank_accounts (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendor_profiles(id) on delete cascade,
  bank_name text not null,
  account_name text not null,
  account_number text not null,
  verified_at timestamptz,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('product','service','property')),
  name text not null,
  slug text not null,
  parent_id uuid references public.categories(id),
  active boolean not null default true,
  unique (type, slug)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendor_profiles(id) on delete restrict,
  category_id uuid references public.categories(id),
  title text not null,
  description text,
  price_kobo bigint not null check (price_kobo >= 0),
  stock_on_hand integer not null default 0 check (stock_on_hand >= 0),
  status text not null default 'draft' check (status in ('draft','available','out_of_stock','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  file_size integer
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  order_number text not null unique,
  total_kobo bigint not null check (total_kobo >= 0),
  status text not null default 'pending_payment',
  collection_code_hash text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vendor_orders (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  vendor_id uuid not null references public.vendor_profiles(id),
  subtotal_kobo bigint not null check (subtotal_kobo >= 0),
  payment_status text not null default 'pending',
  fulfilment_status text not null default 'processing',
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  vendor_order_id uuid not null references public.vendor_orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  title_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price_kobo bigint not null check (unit_price_kobo >= 0)
);

create table public.payment_records (
  id uuid primary key default gen_random_uuid(),
  vendor_order_id uuid not null references public.vendor_orders(id) on delete cascade,
  amount_kobo bigint not null check (amount_kobo >= 0),
  reference text,
  evidence_path text,
  status text not null default 'submitted',
  submitted_at timestamptz,
  confirmed_by uuid references public.profiles(id),
  confirmed_at timestamptz
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  complainant_id uuid not null references public.profiles(id),
  subject_type text not null,
  subject_id uuid,
  category text not null,
  description text not null,
  status text not null default 'pending' check (status in ('pending','under_review','resolved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id uuid,
  reason text,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz not null default now()
);

create index products_status_idx on public.products(status);
create index products_vendor_idx on public.products(vendor_id);
create index orders_customer_idx on public.orders(customer_id);
create index vendor_orders_vendor_idx on public.vendor_orders(vendor_id);
create index complaints_status_idx on public.complaints(status);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.vendor_profiles enable row level security;
alter table public.vendor_bank_accounts enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.vendor_orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_records enable row level security;
alter table public.complaints enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy "Public can read active categories"
on public.categories for select using (active = true);

create policy "Public can read available products"
on public.products for select using (status = 'available');

create policy "Vendors manage own products"
on public.products for all using (
  vendor_id in (
    select vp.id from public.vendor_profiles vp
    where vp.user_id = auth.uid()
  )
);

create policy "Users read own profile"
on public.profiles for select using (id = auth.uid());

create policy "Users update own profile"
on public.profiles for update using (id = auth.uid());

create policy "Customers read own orders"
on public.orders for select using (customer_id = auth.uid());

create policy "Users read own notifications"
on public.notifications for select using (user_id = auth.uid());
