alter table public.internal_users
add column if not exists user_id uuid references auth.users(id) on delete cascade;

create unique index if not exists internal_users_user_id_idx
on public.internal_users(user_id)
where user_id is not null;

create or replace function public.is_internal_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.internal_users
    where active = true
      and (
        user_id = auth.uid()
        or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
  );
$$;

grant execute on function public.is_internal_user() to authenticated;
