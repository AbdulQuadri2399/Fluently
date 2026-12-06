-- P1.8 research questions (AC32.1 to AC32.4, 04 D41).

-- AC32.2: members can change their own "review questions before research runs" setting.
grant update (review_questions) on public.members to authenticated;

-- AC32.1, AC32.4: replace a project's questions in one go (3 to 8; empty clears them so research
-- writes its own). If research has already run with different questions, what it made is marked
-- out of date; friction findings come from the email audits and are left alone.
create or replace function public.save_research_questions(
  p_project uuid,
  p_questions text[],
  p_origin text default 'human'
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  p public.projects%rowtype;
  cleaned text[];
  last_used jsonb;
begin
  select * into p from public.projects where id = p_project;
  if p.id is null or not public.is_member(p.workspace_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_origin not in ('ai', 'human') then
    raise exception 'validation' using errcode = '22023';
  end if;
  select coalesce(array_agg(btrim(q) order by ord), '{}') into cleaned
    from unnest(p_questions) with ordinality as t(q, ord)
    where btrim(q) <> '';
  if cardinality(cleaned) > 0 and (cardinality(cleaned) < 3 or cardinality(cleaned) > 8) then
    raise exception 'validation' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(cleaned) q where char_length(q) < 3 or char_length(q) > 300) then
    raise exception 'validation' using errcode = '22023';
  end if;

  delete from public.research_questions where project_id = p_project;
  insert into public.research_questions (workspace_id, project_id, position, text, origin, created_by, updated_by)
    select p.workspace_id, p_project, ord - 1, q, p_origin, me, me
    from unnest(cleaned) with ordinality as t(q, ord);

  -- AC32.4: research that ran on other questions is now out of date.
  select r.questions into last_used from public.stage_runs r
    where r.project_id = p_project and r.stage = 'research' and r.status in ('succeeded', 'partial')
    order by r.created_at desc limit 1;
  if last_used is not null and last_used is distinct from to_jsonb(cleaned) then
    update public.nodes set stale = true
      where project_id = p_project
        and stage = 'research'
        and deleted_at is null
        and coalesce(data->>'origin', '') <> 'friction';
  end if;
end $$;
revoke all on function public.save_research_questions(uuid, text[], text) from public;
grant execute on function public.save_research_questions(uuid, text[], text) to authenticated;

-- A run uses the project's saved questions; with none saved, it writes its own (AC11.9).
create or replace function public.start_stage(p_project uuid, p_stage text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  p public.projects%rowtype;
  ws public.workspaces%rowtype;
  gate text;
  run uuid;
  steps jsonb;
  qs jsonb;
begin
  select * into p from public.projects where id = p_project for update;
  if p.id is null or not public.is_member(p.workspace_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if exists (select 1 from public.stage_runs r where r.project_id = p_project and r.status in ('queued', 'running')) then
    raise exception 'already_running' using errcode = 'P0004';
  end if;
  if p_stage <> 'research' then
    raise exception 'unsupported_stage' using errcode = '22023';
  end if;
  -- Research needs an approved brief and a passed (or overridden) ethics check (AC10.2, AC10.3).
  select n.status into gate from public.nodes n
    where n.project_id = p_project and n.type = 'ethics' and n.deleted_at is null limit 1;
  if gate is null or gate not in ('ok', 'overridden') or p.current_stage <> 'research' then
    raise exception 'not_ready' using errcode = '22023';
  end if;
  -- AC4.9: needs a toolkit. A project made before the first upload takes the current default.
  if p.toolkit_version_id is null then
    select * into ws from public.workspaces where id = p.workspace_id;
    if ws.default_toolkit_version_id is null then
      raise exception 'no_toolkit' using errcode = 'P0005';
    end if;
    update public.projects set toolkit_version_id = ws.default_toolkit_version_id where id = p_project;
  end if;

  select coalesce(jsonb_agg(q.text order by q.position), '[]'::jsonb) into qs
    from public.research_questions q where q.project_id = p_project;

  steps := '[{"key":"toolkit","status":"waiting"},{"key":"client_data","status":"waiting"},{"key":"papers","status":"waiting"},{"key":"web","status":"waiting"},{"key":"competitors","status":"waiting"},{"key":"reviews","status":"waiting"},{"key":"findings","status":"waiting"},{"key":"synthesis","status":"waiting"}]'::jsonb;
  insert into public.stage_runs (workspace_id, project_id, stage, status, steps, started_by, questions)
  values (p.workspace_id, p_project, p_stage, 'queued', steps, me, qs) returning id into run;
  update public.projects set status = 'running', updated_by = me where id = p_project;
  return run;
end $$;
