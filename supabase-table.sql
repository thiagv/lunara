create table public.stride_workspaces (
  id text primary key,
  data jsonb not null,
  revision bigint not null default 0
);
