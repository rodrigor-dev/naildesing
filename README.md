# NailFlow - Plataforma SaaS de Agendamento para Nail Designer

Sistema profissional de agendamento online para nail designers com controle de disponibilidade em tempo real, gestão de clientes, finanças e notificações WhatsApp.

## Tecnologias

- **Frontend:** Next.js 16, React 19, TypeScript, TailwindCSS
- **UI:** Shadcn/UI (Radix primitives), Lucide React, Recharts
- **Backend:** Next.js API Routes, Supabase (PostgreSQL + Auth)
- **Autenticação:** Supabase Auth (Google, Apple, Email)
- **Deploy:** Vercel (frontend), Render (API opcional)

## Funcionalidades Implementadas

### Autenticação e Perfil
- [x] Login com Google, Apple e Email/Senha
- [x] Cadastro com nome, telefone e aceite de termos
- [x] Perfil completo com histórico de agendamentos
- [x] Finalização de cadastro para usuários OAuth
- [x] Proteção de rotas (admin e cliente)

### Landing Page
- [x] Design feminino com gradientes pink/purple
- [x] Seções: Hero, Serviços, Como Funciona, Galeria, Preços, Depoimentos
- [x] Botão flutuante de agendamento no mobile
- [x] 100% responsiva

### Agendamento Inteligente
- [x] Seleção de serviços com duração e preço
- [x] Calendário com disponibilidade em tempo real
- [x] Cálculo automático de horários disponíveis
- [x] Bloqueio de horários baseado na duração do serviço
- [x] Prevenção de conflitos e sobreposições
- [x] Consideração de horário de almoço, feriados e bloqueios

### Área do Cliente
- [x] Agendamento em 4 etapas (Serviço → Data → Horário → Confirmar)
- [x] Visualização de agendamentos futuros e passados
- [x] Cancelamento de agendamentos
- [x] Histórico completo
- [x] Perfil com estatísticas

### Painel Administrativo
- [x] Dashboard com gráficos e estatísticas
- [x] Gestão de clientes (com busca e notas)
- [x] Agenda diária com slots visuais
- [x] CRUD de serviços (com ativar/desativar)
- [x] Galeria de imagens (upload Supabase Storage)
- [x] Financeiro com gráficos por período
- [x] Configuração de horários de funcionamento
- [x] Gestão de feriados e bloqueios
- [x] Configurações do sistema (WhatsApp, dados da empresa)

### Notificações WhatsApp
- [x] Integração com Evolution API e WhatsApp Cloud API
- [x] Provider configurável (troca futura facilitada)
- [x] Mensagens de lembrete automáticas
- [x] API Route para disparo

### Segurança
- [x] Row Level Security (RLS) no Supabase
- [x] JWT seguro via Supabase Auth
- [x] Proteção de rotas no frontend
- [x] Políticas de acesso por role (admin/client)
- [x] LGPD - Política de Privacidade e Termos de Uso

### Banco de Dados
- [x] 8 tabelas: profiles, services, appointments, business_hours, blocked_dates, gallery, reviews, notification_log
- [x] Índices otimizados
- [x] Triggers de atualização automática
- [x] Trigger de criação de perfil para OAuth

## Pré-requisitos

- Node.js 18+
- npm
- Conta gratuita no [Supabase](https://supabase.com)
- Conta gratuita na [Vercel](https://vercel.com) (para deploy)

## Configuração Passo a Passo

### 1. Configurar Supabase

1. Crie uma conta em [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. No SQL Editor, execute o conteúdo do arquivo `supabase/migrations/00001_schema.sql`
4. Vá em **Authentication → Providers** e ative:
   - Email (já vem ativo por padrão)
   - Google (configure OAuth) - [Guia Oficial](https://supabase.com/docs/guides/auth/social-login/auth-google)
   - Apple (configure OAuth) - [Guia Oficial](https://supabase.com/docs/guides/auth/social-login/auth-apple)
5. Vá em **Storage → Create bucket**:
   - Nome: `gallery`
   - Público: ativado
6. Vá em **Project Settings → API** e copie:
   - `Project URL`
   - `Anon Key`
   - `Service Role Key`

### 2. Configurar Projeto Local

```bash
# Instalar dependências
cd nailflow
npm install

# Copiar arquivo de ambiente
cp .env.local.example .env.local
```

Edite `.env.local` com suas credenciais do Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
WHATSAPP_PROVIDER=evolution
WHATSAPP_URL=
WHATSAPP_API_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Criar Administrador

Conecte-se ao banco Supabase (SQL Editor) e execute:

```sql
-- 1. Crie um usuário admin pelo próprio sistema (cadastro normal)
-- 2. Depois execute no SQL Editor:

UPDATE public.profiles
SET role = 'admin'
WHERE email = 'seu-email@admin.com';
```

### 4. Configurar Serviços Iniciais

Após logar como admin, vá em **Admin → Serviços** e cadastre os serviços:

| Serviço | Duração | Preço |
|---------|---------|-------|
| Manutenção | 90 min | R$ 65 |
| Alongamento | 180 min | R$ 90 |
| Unha em Gel | 180 min | R$ 80 |
| Banho de Gel | 60 min | R$ 55 |
| Blindagem | 45 min | R$ 50 |
| Remoção | 30 min | R$ 35 |

### 5. Configurar Horários

Vá em **Admin → Horários** e configure:
- Dias e horários de funcionamento
- Intervalo de almoço
- Dias bloqueados/feriados

### 6. WhatsApp (Opcional)

Configure no **Admin → Configurações**:
- **Evolution API:** URL da API + API Key
- **Cloud API:** Número de telefone + Token de acesso

### 7. Executar Localmente

```bash
npm run dev
# Abra http://localhost:3000
```

### 8. Deploy na Vercel

```bash
npm run build
# Ou conecte o repositório na Vercel diretamente
```

**Variáveis de ambiente necessárias na Vercel:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SITE_URL` (URL do seu domínio na Vercel)

## Estrutura do Projeto

```
nailflow/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Landing page
│   │   ├── layout.tsx               # Root layout
│   │   ├── globals.css              # Estilos globais
│   │   ├── auth/                    # Autenticação
│   │   │   ├── login/page.tsx       # Login
│   │   │   ├── cadastro/page.tsx    # Cadastro
│   │   │   └── callback/route.ts    # OAuth callback
│   │   ├── cliente/                 # Área do cliente
│   │   │   ├── layout.tsx
│   │   │   ├── agendar/page.tsx     # Agendamento
│   │   │   ├── meus-agendamentos/   # Histórico
│   │   │   └── perfil/page.tsx      # Perfil
│   │   ├── admin/                   # Painel admin
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx             # Dashboard
│   │   │   ├── clientes/            # Gestão clientes
│   │   │   ├── agenda/              # Agenda
│   │   │   ├── servicos/            # Serviços CRUD
│   │   │   ├── galeria/             # Galeria
│   │   │   ├── financeiro/          # Financeiro
│   │   │   ├── horarios/            # Horários
│   │   │   └── configuracoes/       # Configurações
│   │   ├── api/whatsapp/route.ts    # API WhatsApp
│   │   ├── termos/page.tsx          # Termos de uso
│   │   └── privacidade/page.tsx     # Privacidade LGPD
│   ├── components/
│   │   ├── ui/                      # Componentes UI
│   │   ├── landing/                 # Landing components
│   │   ├── auth/                    # Auth components
│   │   ├── cliente/                 # Client components
│   │   └── admin/                   # Admin components
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts            # Cliente browser
│   │   │   ├── server.ts            # Cliente servidor
│   │   │   └── admin.ts             # Cliente admin
│   │   ├── utils.ts                 # Utilitários
│   │   ├── validations.ts           # Schemas Zod
│   │   └── whatsapp.ts              # WhatsApp helpers
│   ├── hooks/
│   │   └── useAuth.ts               # Hook de autenticação
│   └── types/
│       └── index.ts                 # Tipos TypeScript
├── supabase/migrations/
│   └── 00001_schema.sql             # Schema completo
├── .env.local.example               # Exemplo de env
└── README.md
```

## Próximos Passos Recomendados

1. **Configurar Supabase** (essencial para funcionamento)
2. **Adicionar fotos reais** na galeria e landing page
3. **Configurar domínio personalizado** na Vercel
4. **Implementar lembretes automáticos** via CRON job (Vercel Cron Jobs ou external service)
5. **Adicionar página de avaliações** pós-atendimento
6. **Configurar backup automático** do banco Supabase
7. **Implementar webhook de confirmação** de entrega WhatsApp
8. **Adicionar relatórios PDF** exportáveis

## Licença

Todos os direitos reservados.
