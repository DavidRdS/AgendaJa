# AgendaJá 📅

**Sistema de agendamento inteligente integrado ao WhatsApp**, com painel de gestão completo, dashboard financeiro e bot conversacional totalmente automatizado.

---

## Sumário

- [Sobre o Projeto](#sobre-o-projeto)
- [Demonstração](#demonstração)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Configuração](#instalação-e-configuração)
- [Como Rodar](#como-rodar)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Rotas da API](#rotas-da-api)
- [Fluxo do Bot WhatsApp](#fluxo-do-bot-whatsapp)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Licença](#licença)

---

## Sobre o Projeto

O **AgendaJá** resolve um problema real de clínicas, salões, consultórios e qualquer negócio que dependa de agendamentos: **eliminar o trabalho manual de marcar consultas/serviços por telefone ou WhatsApp**.

O cliente envia uma mensagem no WhatsApp → o bot guia o atendimento passo a passo → o agendamento é criado automaticamente no sistema → o gestor acompanha tudo pelo dashboard.

Nenhuma mensagem precisa ser respondida manualmente.

---

## Demonstração

| Tela | Descrição |
|------|-----------|
| `index.html` | Landing page de apresentação do produto |
| `login.html` | Autenticação do administrador |
| `agenda.html` | Calendário de agendamentos e gestão de horários |
| `cadastro.html` | Cadastro de clientes, profissionais e serviços |
| `financeiro.html` | Dashboard financeiro com metas, receitas e pagamentos |

---

## Funcionalidades

### Bot WhatsApp (Automatizado)
- Atendimento conversacional por menus numerados
- Seleção de serviço, profissional, data, horário e forma de pagamento
- Verificação de disponibilidade em tempo real (sem double booking)
- Confirmação do agendamento com número único de protocolo
- Consulta de agendamentos ativos pelo próprio cliente
- Reconexão automática com retry inteligente (até 5 tentativas)

### Dashboard Administrativo
- Login seguro com JWT e hash bcrypt
- Visualização de todos os agendamentos por dia/semana/mês
- Criação, edição e cancelamento de agendamentos manualmente
- Cadastro de profissionais, serviços e clientes
- Gestão de disponibilidade por profissional
- Dashboard financeiro com:
  - Receita total, meta mensal e % de atingimento
  - Gráfico de receita por período
  - Breakdown por forma de pagamento (PIX, cartão, dinheiro)
  - Status dos pagamentos (pendente, pago, cancelado)
  - Ranking de profissionais por faturamento

### Segurança
- Autenticação JWT com expiração configurável
- Rate limiting global (proteção contra brute force e DDoS)
- Helmet.js para headers HTTP seguros
- CORS configurado por lista de origens permitidas
- Sanitização de inputs com `xss` e `express-validator`
- Senhas com bcrypt (rounds configuráveis)
- Body parser limitado a 10kb (proteção contra payloads gigantes)

---

## Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (HTML/CSS/JS)               │
│  index.html  │  login.html  │  agenda.html  │ financeiro │
└──────────────────────────┬──────────────────────────────┘
                           │ REST API (fetch/axios)
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  BACKEND — Node.js + Express             │
│                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │   Routes    │  │  Controllers │  │   Middleware   │  │
│  │  /auth      │  │  auth        │  │  JWT auth      │  │
│  │  /appoints  │→ │  appointments│  │  rate limit    │  │
│  │  /financial │  │  financial   │  │  validation    │  │
│  │  /dashboard │  │  dashboard   │  │  XSS sanitize  │  │
│  │  /profess.  │  │  professional│  └────────────────┘  │
│  │  /whatsapp  │  │  whatsapp    │                       │
│  └─────────────┘  └──────────────┘                       │
│                                                          │
│  ┌──────────────────────────────────────────────────┐    │
│  │               WhatsApp Service                    │    │
│  │  whatsapp-web.js (Puppeteer)                      │    │
│  │  Máquina de estados: INITIAL → MENU → SERVICE     │    │
│  │  → PROFESSIONAL → DATE → TIME → PAYMENT → CONFIRM│    │
│  └──────────────────────────────────────────────────┘    │
│                                                          │
│  ┌──────────────────────────────────────────────────┐    │
│  │              Prisma ORM + SQLite                  │    │
│  │  User │ Professional │ Client │ Appointment       │    │
│  │  ServiceType │ Payment │ Availability │ WA Session│    │
│  └──────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
              ┌─────────────────────┐
              │  WhatsApp Web API   │
              │  (QR Code scan)     │
              └─────────────────────┘
```

---

## Tecnologias

### Backend
| Tecnologia | Versão | Função |
|------------|--------|--------|
| **Node.js** | 18+ | Runtime JavaScript |
| **Express.js** | 4.18 | Framework HTTP |
| **Prisma ORM** | 5.7 | ORM e migrations do banco |
| **SQLite** | — | Banco de dados (dev) / PostgreSQL (prod) |
| **whatsapp-web.js** | 1.34 | Integração com WhatsApp via Puppeteer |
| **jsonwebtoken** | 9.0 | Autenticação JWT |
| **bcryptjs** | 2.4 | Hash de senhas |
| **helmet** | 7.1 | Headers de segurança HTTP |
| **express-rate-limit** | 7.1 | Rate limiting |
| **express-validator** | 7.0 | Validação de inputs |
| **xss** | 1.0 | Sanitização contra XSS |
| **winston** | 3.11 | Sistema de logs estruturados |
| **morgan** | 1.10 | Logging de requisições HTTP |
| **cors** | 2.8 | Controle de CORS |
| **dotenv** | 16 | Variáveis de ambiente |
| **qrcode-terminal** | 0.12 | Exibição do QR Code no terminal |

### Frontend
| Tecnologia | Função |
|------------|--------|
| **HTML5 + CSS3** | Interface responsiva |
| **JavaScript (Vanilla)** | Lógica do dashboard |
| **Fetch API** | Comunicação com o backend |

---

## Pré-requisitos

- **Node.js** v18 ou superior — [nodejs.org](https://nodejs.org)
- **npm** v9 ou superior (instalado com Node.js)
- **Google Chrome** ou **Chromium** instalado (necessário para o Puppeteer/WhatsApp Web)
- Um número de **WhatsApp** disponível para ser usado como bot (pode ser um número adicional)

---

## Instalação e Configuração

### 1. Clone o repositório

```bash
git clone https://github.com/DavidRdS/agendaja.git
cd agendaja
```

### 2. Configure as variáveis de ambiente

```bash
cd backend
cp .env.example .env
```

Abra o arquivo `.env` e preencha os valores (veja a seção [Variáveis de Ambiente](#variáveis-de-ambiente)).

### 3. Execute o setup automático (Windows)

```bat
cd backend
setup.bat
```

O script faz automaticamente:
1. Instala as dependências (`npm install`)
2. Gera o cliente Prisma (`prisma generate`)
3. Cria o banco de dados (`prisma db push`)
4. Popula os dados iniciais (`node prisma/seed.js`)

### 3. (Alternativa manual — Windows/Linux/Mac)

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js
```

---

## Como Rodar

### Iniciar o backend

```bash
cd backend

# Desenvolvimento (com hot reload via nodemon)
npm run dev

# Produção
npm start
```

O servidor sobe na porta `3000` (ou a porta definida em `PORT` no `.env`).

Você verá no terminal:
```
AgendaJá API rodando na porta 3000
Health check: http://localhost:3000/api/health
Status WhatsApp: http://localhost:3000/api/whatsapp
Inicializando cliente WhatsApp...
[QR Code aparece aqui]
```

### Conectar o WhatsApp

1. Aguarde o QR Code aparecer no terminal
2. Abra o WhatsApp no celular → **Dispositivos Conectados** → **Conectar um dispositivo**
3. Escaneie o QR Code
4. O terminal exibirá: `WhatsApp conectado e pronto para receber agendamentos!`

> A sessão fica salva em `backend/whatsapp-session/`. Nas próximas inicializações o login é automático.

### Abrir o frontend

Abra qualquer arquivo HTML diretamente no navegador ou use o Live Server do VS Code:

- `index.html` → Landing page
- `login.html` → Acesso ao painel
- Credenciais padrão: `admin@agendaja.com` / `Admin@123`

---

## Variáveis de Ambiente

Copie `backend/.env.example` para `backend/.env` e configure:

```env
# Servidor
PORT=3000
NODE_ENV=development

# Banco de Dados
# SQLite (desenvolvimento):
DATABASE_URL="file:./agendaja.db"
# PostgreSQL (produção):
# DATABASE_URL="postgresql://user:password@localhost:5432/agendaja"

# JWT
JWT_SECRET=troque_por_uma_chave_secreta_longa_e_aleatoria
JWT_EXPIRES_IN=7d

# CORS — URL do frontend
FRONTEND_URL=http://localhost:5500

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000   # 15 minutos
RATE_LIMIT_MAX=100            # requisições por janela
BCRYPT_ROUNDS=12
```

> **Nunca** faça commit do arquivo `.env` com credenciais reais. Ele já está no `.gitignore`.

---

## Rotas da API

### Auth
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| `POST` | `/api/auth/login` | Login do administrador | — |
| `GET` | `/api/auth/me` | Dados do usuário logado | JWT |

### Agendamentos
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| `GET` | `/api/appointments` | Listar agendamentos | JWT |
| `POST` | `/api/appointments` | Criar agendamento | JWT |
| `PUT` | `/api/appointments/:id` | Atualizar agendamento | JWT |
| `DELETE` | `/api/appointments/:id` | Cancelar agendamento | JWT |

### Profissionais
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| `GET` | `/api/professionals` | Listar profissionais | JWT |
| `POST` | `/api/professionals` | Cadastrar profissional | JWT |
| `PUT` | `/api/professionals/:id` | Atualizar profissional | JWT |

### Financeiro
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| `GET` | `/api/financial/summary` | Resumo financeiro | JWT |
| `GET` | `/api/financial/payments` | Listar pagamentos | JWT |
| `PATCH` | `/api/financial/payments/:id` | Atualizar status de pagamento | JWT |

### Dashboard
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| `GET` | `/api/dashboard` | Métricas gerais do painel | JWT |

### WhatsApp
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| `GET` | `/api/whatsapp` | Status da conexão | JWT |
| `GET` | `/api/whatsapp/qr` | QR Code para escanear | JWT |

### Health Check
| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/health` | Status da API |

---

## Fluxo do Bot WhatsApp

O bot usa uma **máquina de estados** armazenada no banco por número de telefone. Cada cliente tem seu próprio estado de conversa independente.

```
Cliente envia mensagem
        │
        ▼
  [INITIAL / MENU]
  Bot exibe menu:
  1 - Agendar
  2 - Ver agendamentos
  3 - Cancelar
  4 - Atendente
        │
        │ (opção 1)
        ▼
  [SELECT_SERVICE]
  Lista serviços disponíveis
  com preço e duração
        │
        ▼
  [SELECT_PROFESSIONAL]
  Lista profissionais ativos
        │
        ▼
  [SELECT_DATE]
  Cliente digita DD/MM/AAAA
        │
        ▼
  [SELECT_TIME]
  Mostra horários livres do dia
  (08h às 17h, sem conflito)
        │
        ▼
  [SELECT_PAYMENT]
  PIX / Crédito / Débito / Dinheiro
        │
        ▼
  [CONFIRM]
  Resumo completo → Cliente confirma
        │
        ▼
  [DONE]
  Agendamento criado no banco
  Número de protocolo enviado 🎉

  ─────────────────────────────────
  Em qualquer etapa: "CANCELAR" ou
  "0" reinicia para o menu inicial.
```

---

## Estrutura de Pastas

```
agendaja/
├── README.md
├── .gitignore
├── index.html           # Landing page
├── login.html           # Tela de login
├── agenda.html          # Calendário de agendamentos
├── cadastro.html        # Cadastro de entidades
├── financeiro.html      # Dashboard financeiro
├── style.css            # Estilos globais do frontend
├── api.js               # Client HTTP do frontend
├── functions.js         # Utilitários do frontend
└── backend/
    ├── server.js         # Entry point — sobe o Express e o WhatsApp
    ├── package.json
    ├── .env.example      # Template de variáveis de ambiente
    ├── setup.bat         # Script de setup para Windows
    ├── prisma/
    │   ├── schema.prisma # Modelos do banco de dados
    │   └── seed.js       # Dados iniciais (admin, serviços, profissionais)
    └── src/
        ├── app.js        # Configuração do Express (middlewares, rotas)
        ├── config/
        │   ├── database.js        # Instância do Prisma Client
        │   ├── logger.js          # Configuração do Winston
        │   └── whatsappClient.js  # Inicialização e reconexão do WhatsApp
        ├── controllers/
        │   ├── authController.js
        │   ├── appointmentController.js
        │   ├── financialController.js
        │   ├── dashboardController.js
        │   ├── professionalController.js
        │   └── whatsappController.js
        ├── middleware/
        │   ├── auth.js       # Verificação do JWT
        │   ├── security.js   # Rate limiting
        │   └── validate.js   # Validação de inputs
        ├── routes/
        │   ├── auth.js
        │   ├── appointments.js
        │   ├── financial.js
        │   ├── dashboard.js
        │   ├── professionals.js
        │   └── whatsapp.js
        └── services/
            └── whatsappService.js  # Máquina de estados do bot
```

---

## Scripts Disponíveis

Dentro de `backend/`:

```bash
npm run dev         # Inicia com nodemon (hot reload)
npm start           # Inicia em produção
npm run db:generate # Gera o Prisma Client
npm run db:push     # Aplica o schema no banco (sem migrations)
npm run db:migrate  # Cria e aplica uma migration
npm run db:seed     # Popula dados iniciais
npm run db:studio   # Abre o Prisma Studio (GUI do banco)
npm run db:reset    # Reseta o banco de dados
```

---

## Implantação em Produção

Para produção, substitua o SQLite por PostgreSQL:

```env
DATABASE_URL="postgresql://user:password@host:5432/agendaja"
NODE_ENV=production
JWT_SECRET=chave_muito_longa_e_aleatoria_de_producao
```

Execute as migrations ao invés de `db push`:

```bash
npx prisma migrate deploy
```

O bot WhatsApp requer um servidor com **interface gráfica** (ou Xvfb no Linux) para o Puppeteer. Alternativas: VPS com Ubuntu Desktop, ECS com Fargate + Xvfb, ou Docker com display virtual.

---

## Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

Desenvolvido por [DavidRdS](https://github.com/DavidRdS)
