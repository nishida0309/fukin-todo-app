-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- tasks: タスク本体
create table tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  title text not null,
  description text,
  priority int default 3 check (priority >= 1 and priority <= 5),
  energy_required int default 3 check (energy_required >= 1 and energy_required <= 5),
  estimated_minutes int check (estimated_minutes is null or (estimated_minutes >= 1 and estimated_minutes <= 480)),
  due_date timestamp with time zone,
  status text default 'todo' check (status in ('todo', 'doing', 'done', 'archived')),
  created_at timestamp with time zone default now()
);

-- RLS: ユーザーは自分のデータのみアクセス可
alter table tasks enable row level security;

create policy "Users can view own tasks"
  on tasks for select
  using (auth.uid() = user_id);

create policy "Users can insert own tasks"
  on tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update own tasks"
  on tasks for update
  using (auth.uid() = user_id);

create policy "Users can delete own tasks"
  on tasks for delete
  using (auth.uid() = user_id);

-- Index for common queries
create index tasks_user_status_idx on tasks (user_id, status);
create index tasks_user_due_date_idx on tasks (user_id, due_date);
