-- Tabela para Containers (Colunas do Kanban)
create table if not exists public.kanban_maturador_container (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  created_at timestamptz default now()
);

-- Tabela para Cards (Tarefas)
create table if not exists public.kanban_maturador_card (
  id uuid default gen_random_uuid() primary key,
  title text not null default 'Sem título',
  phone text default '-',
  label text default 'etiqueta',
  carrier text default 'vivo', -- Valores esperados: 'vivo', 'claro', 'tim'
  badges jsonb default '[]'::jsonb, -- Array de objetos { text, color }
  chip_info jsonb default '[]'::jsonb, -- Array de strings com informações adicionais
  chip_status text default 'active', -- Valores esperados: 'active', 'inactive'
  container_id uuid references public.kanban_maturador_container(id) on delete cascade,
  created_at timestamptz default now()
);

-- Habilitar Row Level Security (RLS)
alter table public.kanban_maturador_container enable row level security;
alter table public.kanban_maturador_card enable row level security;

-- Políticas de acesso para Containers (Permite tudo para anon e authenticated)
-- Ajuste conforme necessário para maior segurança em produção
create policy "Enable all access for containers"
on public.kanban_maturador_container
for all
using (true)
with check (true);

-- Políticas de acesso para Cards (Permite tudo para anon e authenticated)
create policy "Enable all access for cards"
on public.kanban_maturador_card
for all
using (true)
with check (true);

-- Índices para otimizar ordenação e buscas por container
create index if not exists idx_kanban_card_container_id on public.kanban_maturador_card(container_id);
