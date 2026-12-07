-- P1.10 (04 D54): a card's updated_at moves only when its content changes. Marking cards out of
-- date (stale) touches many cards at once, for example when an email is added (AC31.9); that alone
-- must not count as a change, or the Audit report would ask to re-audit every email.
create or replace function public.nodes_set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (to_jsonb(new) - 'stale' - 'updated_at' - 'updated_by')
     = (to_jsonb(old) - 'stale' - 'updated_at' - 'updated_by') then
    new.updated_at := old.updated_at;
  else
    new.updated_at := now();
  end if;
  return new;
end $$;
--> statement-breakpoint
drop trigger if exists nodes_updated_at on public.nodes;
--> statement-breakpoint
create trigger nodes_updated_at before update on public.nodes
  for each row execute function public.nodes_set_updated_at();
