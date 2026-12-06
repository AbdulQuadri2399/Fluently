-- P1.7 (AC34.1): each research run keeps its answer to every research question: the answer in
-- plain words, the findings (card ids) behind it and what is still unknown.
alter table public.stage_runs add column answers jsonb not null default '[]'::jsonb;
