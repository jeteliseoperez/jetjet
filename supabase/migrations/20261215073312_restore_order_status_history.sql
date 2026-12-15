-- Restore order status history after the previous cleanup was reversed.
create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  old_status text not null,
  new_status text not null,
  actor_id uuid null references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create index order_status_history_order_id_idx
  on public.order_status_history(order_id);
create index order_status_history_changed_at_idx
  on public.order_status_history(changed_at desc);

alter table public.order_status_history enable row level security;

revoke all on table public.order_status_history from anon, authenticated;
grant select on table public.order_status_history to authenticated;

create policy "Admins and sales managers can view order status history"
on public.order_status_history
for select
to authenticated
using (
  (select private.current_user_has_role(array['admin', 'sales_manager']))
);

create or replace function private.capture_beverages_order_status_history()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_actor uuid;
begin
  v_actor := coalesce(new.updated_by, auth.uid());

  if v_actor is not null then
    select p.id
      into v_actor
    from public.profiles as p
    where p.id = v_actor;
  end if;

  insert into public.order_status_history (
    order_id, old_status, new_status, actor_id, changed_at
  )
  values (
    new.id, old.status::text, new.status::text, v_actor, coalesce(new.updated_at, now())
  );

  return new;
end;
$function$;

revoke all on function private.capture_beverages_order_status_history() from public, anon, authenticated;

create trigger orders_capture_status_history
after update on public.orders
for each row
when (old.status is distinct from new.status)
execute function private.capture_beverages_order_status_history();

-- Restore the two entries that were present before the table was removed.
-- The first actor is unavailable from the captured pre-deletion query, so it remains NULL.
insert into public.order_status_history (
  order_id, old_status, new_status, actor_id, changed_at
)
select
  o.id,
  'pending',
  'processing',
  null,
  timestamptz '2026-12-15 02:45:12.398205+00'
from public.orders o
where o.order_number = 'ORD-7DE1DDC2C5'
  and o.is_sample = false
  and not exists (
    select 1 from public.order_status_history h
    where h.order_id = o.id
      and h.old_status = 'pending'
      and h.new_status = 'processing'
      and h.changed_at = timestamptz '2026-12-15 02:45:12.398205+00'
  );

insert into public.order_status_history (
  order_id, old_status, new_status, actor_id, changed_at
)
select
  o.id,
  'processing',
  'completed',
  o.updated_by,
  timestamptz '2026-12-15 06:27:32.698013+00'
from public.orders o
where o.order_number = 'ORD-7DE1DDC2C5'
  and o.is_sample = false
  and o.updated_at = timestamptz '2026-12-15 06:27:32.698013+00'
  and not exists (
    select 1 from public.order_status_history h
    where h.order_id = o.id
      and h.old_status = 'processing'
      and h.new_status = 'completed'
      and h.changed_at = timestamptz '2026-12-15 06:27:32.698013+00'
  );
