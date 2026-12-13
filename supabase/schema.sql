-- ============================================================================
-- LankaERP — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Every seller can ONLY read, insert, update, and delete their own records.
-- Uses (select auth.uid()) for optimal RLS initPlan performance.
-- ============================================================================

-- Uses built-in gen_random_uuid() (PostgreSQL 13+)

-- ----------------------------------------------------------------------------
-- 1. PRODUCTS (Inventory & Purchases)
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  sku text not null,
  category text not null default 'General',
  cost_price integer not null default 0 check (cost_price >= 0),
  selling_price integer not null default 0 check (selling_price >= 0),
  current_stock integer not null default 0 check (current_stock >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_products_user_created
  on public.products (user_id, created_at desc);

alter table public.products enable row level security;

drop policy if exists "products_select_own" on public.products;
create policy "products_select_own"
  on public.products for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own"
  on public.products for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own"
  on public.products for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "products_delete_own" on public.products;
create policy "products_delete_own"
  on public.products for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 2. ORDERS (Sales & COD Orders)
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  order_code text not null,
  customer_name text not null,
  phone text not null,
  address text,
  city text not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1 check (quantity >= 1),
  unit_cost integer not null default 0 check (unit_cost >= 0),
  selling_price integer not null default 0 check (selling_price >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  source text not null check (source in ('FB', 'Insta', 'TikTok', 'WhatsApp')),
  status text not null check (status in ('Pending', 'Delivered', 'Returned')),
  notes text,
  created_at timestamptz not null default now(),
  constraint orders_user_order_code_unique unique (user_id, order_code)
);

create index if not exists idx_orders_user_created
  on public.orders (user_id, created_at desc);

create index if not exists idx_orders_user_status
  on public.orders (user_id, status);

create index if not exists idx_orders_product_id
  on public.orders (product_id);

alter table public.orders enable row level security;

drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own"
  on public.orders for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "orders_update_own" on public.orders;
create policy "orders_update_own"
  on public.orders for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "orders_delete_own" on public.orders;
create policy "orders_delete_own"
  on public.orders for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 3. EXPENSES (Marketing Ad Spend & Operating Expenses)
-- ----------------------------------------------------------------------------
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (
    category in (
      'FB Ads',
      'TikTok Ads',
      'Insta Ads',
      'Packaging',
      'Courier',
      'Staff & Rent',
      'Other'
    )
  ),
  amount integer not null default 0 check (amount >= 0),
  expense_date date not null default current_date,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_expenses_user_date
  on public.expenses (user_id, expense_date desc);

alter table public.expenses enable row level security;

drop policy if exists "expenses_select_own" on public.expenses;
create policy "expenses_select_own"
  on public.expenses for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "expenses_insert_own" on public.expenses;
create policy "expenses_insert_own"
  on public.expenses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "expenses_update_own" on public.expenses;
create policy "expenses_update_own"
  on public.expenses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "expenses_delete_own" on public.expenses;
create policy "expenses_delete_own"
  on public.expenses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Ensure authenticated role has table privileges (RLS enforces per-user rows)
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;

-- ----------------------------------------------------------------------------
-- 4. PROFILES (SaaS 24-Hour Free Trial, Pro Plan & Admin Controls)
-- ----------------------------------------------------------------------------
create schema if not exists private;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  store_name text,
  plan_status text not null default 'trial' check (plan_status in ('trial', 'active', 'expired')),
  trial_ends_at timestamptz not null default (now() + interval '24 hours'),
  subscription_ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_created_at
  on public.profiles (created_at desc);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (
    (select auth.uid()) = id
    or lower(coalesce(((select auth.jwt()) ->> 'email'), '')) = 'zyluze@gmail.com'
  );

drop policy if exists "profiles_update_admin_only" on public.profiles;
create policy "profiles_update_admin_only"
  on public.profiles for update
  to authenticated
  using (lower(coalesce(((select auth.jwt()) ->> 'email'), '')) = 'zyluze@gmail.com')
  with check (lower(coalesce(((select auth.jwt()) ->> 'email'), '')) = 'zyluze@gmail.com');

revoke all on public.profiles from anon;
revoke all on public.profiles from authenticated;
grant select, update on public.profiles to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_admin boolean;
begin
  is_admin := lower(coalesce(new.email, '')) = 'zyluze@gmail.com';

  insert into public.profiles (
    id, email, store_name, plan_status, trial_ends_at, subscription_ends_at, created_at, updated_at
  )
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'store_name', '')), ''),
    case when is_admin then 'active' else 'trial' end,
    coalesce(new.created_at, now()) + interval '24 hours',
    null,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
