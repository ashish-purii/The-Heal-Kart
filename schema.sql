-- Database Schema for The Heal Kart

-- 1. Profiles Table (Public metadata for users)
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  phone text,
  address text,
  avatar_url text,
  updated_at timestamp with time zone,
  
  constraint username_length check (char_length(full_name) >= 3)
);

-- Turn on Row Level Security
alter table public.profiles enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- 2. Products Table
create table public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  price numeric not null check (price >= 0),
  image_url text,
  category text not null,
  stock integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on RLS
alter table public.products enable row level security;

-- Policies for Products
create policy "Products are viewable by everyone."
  on products for select
  using ( true );

-- Only admins should be able to insert/update/delete. 
-- For now, we will allow authenticated users to Insert for demo purposes, 
-- OR you typically check a specific email or role.
create policy "Authenticated users can upload products (Demo)."
  on products for insert
  to authenticated
  with check ( true );

create policy "Authenticated users can update products (Demo)."
  on products for update
  to authenticated
  using ( true );


-- 3. Cart Items Table
create table public.cart_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  product_id uuid references public.products not null,
  quantity integer default 1 check (quantity > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.cart_items enable row level security;

create policy "Users can view their own cart."
  on cart_items for select
  using ( auth.uid() = user_id );

create policy "Users can insert into their own cart."
  on cart_items for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own cart."
  on cart_items for update
  using ( auth.uid() = user_id );

create policy "Users can delete from their own cart."
  on cart_items for delete
  using ( auth.uid() = user_id );


-- 4. Orders Table
create table public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  full_name text not null,
  address text not null,
  details text, -- additional notes
  total_amount numeric not null,
  status text default 'Pending', -- Pending, Shipped, Delivered
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.orders enable row level security;

create policy "Users can view their own orders."
  on orders for select
  using ( auth.uid() = user_id );

create policy "Users can create orders."
  on orders for insert
  with check ( auth.uid() = user_id );
  
-- Allow admins to view all orders (Simplified: In real world, use a Role or Admin ID check)
-- For now, we rely on the implementation logic, or you can add a policy like:
-- create policy "Admins can view all" on orders for select using ( auth.email() = 'admin@thehealkart.com' );


-- 5. Order Items Table
create table public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders not null,
  product_id uuid references public.products not null,
  product_name text not null, -- Snapshot of name at time of purchase
  price numeric not null, -- Snapshot of price at time of purchase
  quantity integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.order_items enable row level security;

create policy "Users can view their own order items."
  on order_items for select
  using ( auth.uid() = (select user_id from public.orders where id = order_items.order_id) );

create policy "Users can create order items."
  on order_items for insert
  with check ( auth.uid() = (select user_id from public.orders where id = order_items.order_id) );

-- 6. Prescriptions Table
create table public.prescriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  image_url text not null,
  status text default 'Pending', -- Pending, Approved, Rejected
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.prescriptions enable row level security;

create policy "Users can view their own prescriptions."
  on prescriptions for select
  using ( auth.uid() = user_id );

create policy "Users can upload prescriptions."
  on prescriptions for insert
  with check ( auth.uid() = user_id );

-- STORAGE POLICIES (Must be run after creating 'prescriptions' bucket)
-- Note: You might need to manually create the bucket 'prescriptions' in Storage first, 
-- or run: insert into storage.buckets (id, name) values ('prescriptions', 'prescriptions');

-- Allow authenticated uploads to 'prescriptions' bucket
create policy "Authenticated users can upload prescription images."
on storage.objects for insert
to authenticated
with check ( bucket_id = 'prescriptions' );

-- Allow users to view their own uploaded files
create policy "Users can view their own prescription images."
on storage.objects for select
to authenticated
using ( bucket_id = 'prescriptions' and auth.uid()::text = (storage.foldername(name))[1] );
