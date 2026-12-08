-- DS33 (2026-12-08): Replace email. Members swap an email for a new version (pasted HTML, .html
-- or .eml) while keeping its card, links and place. Emails stay closed to direct edits (D37); this
-- function is the one way to change one, and checks membership itself because it runs as owner
-- (it also clears the old phone renders, which members can't delete). Everything the email fed is
-- marked out of date, as when an email is added (AC31.9).
create or replace function public.replace_email(
  p_email uuid, p_source text, p_subject text, p_html text, p_parts jsonb, p_upload uuid
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  e public.emails%rowtype;
begin
  select * into e from public.emails where id = p_email for update;
  if e.id is null or not public.is_member(e.workspace_id) then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if p_source not in ('paste', 'html', 'eml')
     or char_length(coalesce(trim(p_subject), '')) not between 1 and 300
     or char_length(coalesce(p_html, '')) not between 1 and 1000000 then
    raise exception 'invalid' using errcode = '22023';
  end if;
  if p_upload is not null and not exists (
    select 1 from public.uploads where id = p_upload and project_id = e.project_id
  ) then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  update public.emails
     set source = p_source, subject = trim(p_subject), preheader = p_parts ->> 'preheader',
         html = p_html, parts = p_parts, upload_id = p_upload, updated_at = now()
   where id = p_email;
  if e.node_id is not null then
    update public.nodes
       set title = trim(p_subject),
           data = data || jsonb_build_object(
             'source', p_source,
             'buttons', coalesce(jsonb_array_length(p_parts -> 'ctas'), 0),
             'hasPreheader', (p_parts ->> 'preheader') is not null,
             'words', coalesce((p_parts ->> 'wordCount')::int, 0)),
           updated_by = me
     where id = e.node_id;
  end if;
  delete from public.email_renders where email_id = p_email;
  perform public.mark_email_outputs_stale(e.project_id);
  return p_email;
end $$;
--> statement-breakpoint
revoke all on function public.replace_email(uuid, text, text, text, jsonb, uuid) from public, anon;
--> statement-breakpoint
grant execute on function public.replace_email(uuid, text, text, text, jsonb, uuid) to authenticated;
