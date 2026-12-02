
# ViaSegura

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase)
![Leaflet](https://img.shields.io/badge/Leaflet-Mapas-199900?logo=leaflet)
![ESLint](https://img.shields.io/badge/ESLint-0_problemas-success)
![Testes](https://img.shields.io/badge/Testes_funcionais-13%2F13-success)

## Sobre o projeto

O ViaSegura é uma aplicação web colaborativa voltada ao monitoramento e registro de ocorrências urbanas, permitindo que os usuários compartilhem informações sobre situações que possam comprometer a segurança e a mobilidade da população.

A aplicação utiliza um mapa interativo para apresentar ocorrências georreferenciadas, facilitando a identificação de áreas de risco e auxiliando na tomada de decisões durante deslocamentos urbanos.

O projeto foi desenvolvido no contexto da disciplina de Engenharia de Software II, do curso de Sistemas de Informação da Universidade Federal do Piauí (UFPI), Campus Senador Helvídio Nunes de Barros, em Picos-PI.

## Objetivos

- Facilitar o compartilhamento de informações sobre ocorrências urbanas.
- Promover a colaboração entre cidadãos.
- Auxiliar na identificação de situações de risco.
- Disponibilizar informações geográficas de maneira acessível.
- Aplicar boas práticas de engenharia, segurança e qualidade de software.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Acesso ao mapa como visitante.
- Mapa interativo de ocorrências.
- Geolocalização do usuário.
- Exibição da margem de precisão da localização.
- Busca de endereços.
- Registro de ocorrências georreferenciadas.
- Filtragem por categorias de ocorrências.
- Expiração temporal das ocorrências.
- Gerenciamento do perfil.
- Configurações individuais.
- Gerenciamento de contatos de emergência.
- Controle de acesso às funcionalidades privadas.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Desenvolvimento da interface |
| TypeScript | Tipagem estática |
| Vite | Ambiente de desenvolvimento e compilação |
| Rolldown | Empacotamento e divisão de código |
| Supabase | Backend e autenticação |
| PostgreSQL | Banco de dados relacional |
| Leaflet | Visualização de mapas |
| OpenStreetMap | Dados cartográficos |
| Nominatim | Busca de endereços |
| Tailwind CSS | Estilização |
| shadcn/ui | Componentes de interface |
| React Router | Gerenciamento de rotas |
| TanStack Query | Infraestrutura de gerenciamento de consultas |
| ESLint | Análise estática do código |
| Git | Controle de versão |

## Arquitetura do sistema

A aplicação utiliza uma arquitetura cliente-servidor, com frontend desenvolvido em React e backend disponibilizado pelo Supabase.

```mermaid
flowchart TD
    A[Usuário] --> B[Frontend React e TypeScript]
    B --> C[React Router]
    B --> D[Leaflet]
    B --> E[Supabase]
    D --> F[OpenStreetMap]
    B --> G[Nominatim]
    B --> H[API de Geolocalização]
    E --> I[Supabase Auth]
    E --> J[PostgreSQL]
    J --> K[Row Level Security]
```

## Estrutura do projeto

```text
ViaSegura/
├── public/
├── src/
│   ├── components/
│   │   └── ui/
│   ├── contexts/
│   ├── hooks/
│   ├── integrations/
│   │   └── supabase/
│   ├── lib/
│   ├── pages/
│   ├── types/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
│   ├── migrations/
│   └── config.toml
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tailwind.config.ts
├── vite.config.ts
└── README.md
```

## Instalação e execução

### Pré-requisitos

- Node.js compatível com o Vite 8.
- npm.
- Git.
- Conta e projeto no Supabase.

O ambiente utilizado durante a validação foi o Node.js 26.14.0.

### 1. Clonar o repositório

```bash
git clone https://github.com/caaszlu/ViaSegura.git
cd ViaSegura
```

### 2. Instalar as dependências

```bash
npm ci
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto utilizando o arquivo `.env.example` como referência.

```env
VITE_SUPABASE_PROJECT_ID=your_project_id
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_SUPABASE_URL=https://your_project_id.supabase.co
```

Substitua os valores pelos dados do seu projeto Supabase.

Utilize exclusivamente uma chave publicável no frontend. Nunca utilize uma chave secreta ou service_role em variáveis VITE_.

### 4. Configurar o banco de dados

Crie um projeto no Supabase e aplique os arquivos SQL disponíveis em `supabase/migrations/`, respeitando sua ordem cronológica.

Configure também as URLs de autenticação de acordo com o ambiente utilizado.

As migrações devem ser verificadas antes de sua aplicação em um novo ambiente.

### 5. Executar a aplicação

```bash
npm run dev
```

Acesse:

http://localhost:8080

## Banco de dados

O sistema utiliza PostgreSQL por meio do Supabase.

| Tabela | Responsabilidade |
|---|---|
| profiles | Informações do perfil dos usuários |
| occurrences | Registro das ocorrências urbanas |
| emergency_contacts | Contatos de emergência |
| user_settings | Configurações individuais |

O banco de dados possui políticas de Row Level Security (RLS) para controlar o acesso aos registros.

## Segurança e privacidade

Durante o processo de manutenção, foram implementadas e verificadas melhorias de segurança, incluindo:

- Atualização de dependências vulneráveis.
- Verificação das políticas de RLS nas quatro tabelas.
- Isolamento dos dados privados entre usuários.
- Restrição de acesso às rotas privadas.
- Limitação do acesso de visitantes ao mapa.
- Restrição da leitura pública do identificador do autor das ocorrências.
- Escape de conteúdo textual em popups do mapa para mitigar XSS.
- Proteção dos arquivos de ambiente pelo Git.
- Separação entre configurações locais e exemplos públicos.
- Registro das alterações de permissões em uma migração SQL.

As descrições e coordenadas das ocorrências ativas permanecem publicamente consultáveis. Portanto, informações pessoais ou sensíveis não devem ser incluídas nesses registros.

## Otimizações realizadas

O projeto passou por um processo de manutenção e otimização, contemplando:

- Atualização do Vite e de suas dependências.
- Remoção de dependências identificadas como não utilizadas.
- Implementação de Lazy Loading nas páginas.
- Divisão dos arquivos JavaScript em chunks.
- Separação dos módulos do Supabase em um bundle independente.
- Correção das dependências de hooks do React.
- Adequação dos componentes ao React Fast Refresh.
- Correção de problemas identificados pelo ESLint.
- Validação da tipagem com TypeScript.

## Resultados comparativos

Resultados registrados durante o processo de manutenção, concluído em 2 de dezembro de 2026.

| Indicador | Antes | Depois | Redução |
|---|---:|---:|---:|
| Vulnerabilidades identificadas pelo npm audit | 25 | 0 | 100% |
| Erros de ESLint | 6 | 0 | 100% |
| Avisos de ESLint | 10 | 0 | 100% |
| JavaScript principal | 765,37 kB | 331,17 kB | 56,73% |
| JavaScript principal compactado (gzip) | 226,81 kB | 106,65 kB | 52,98% |

### Evolução do bundle principal

```mermaid
xychart-beta
    title "Evolução do JavaScript principal (kB)"
    x-axis ["Original", "Vite 8", "Lazy Loading", "Final"]
    y-axis "Tamanho em kB" 0 --> 800
    bar [765.37, 756.82, 500, 331.17]
```

A biblioteca do Supabase foi separada em um arquivo de aproximadamente 160,77 kB, favorecendo o reaproveitamento do cache.

Os percentuais apresentados correspondem ao arquivo JavaScript principal, não ao volume total de dados transferidos nem ao tempo real de carregamento da aplicação.

## Testes e validação

Foram realizados testes funcionais manuais na versão compilada da aplicação.

| Funcionalidade | Resultado |
|---|---|
| Página inicial | Aprovado |
| Acesso como visitante | Aprovado |
| Carregamento do mapa | Aprovado |
| Cadastro | Aprovado |
| Login | Aprovado |
| Geolocalização | Aprovado |
| Busca de endereços | Aprovado |
| Registro de ocorrência | Aprovado |
| Filtros de ocorrências | Aprovado |
| Perfil | Aprovado |
| Configurações | Aprovado |
| Contatos de emergência | Aprovado |
| Logout | Aprovado |

**Resultado: 13 de 13 testes funcionais aprovados.**

Também foram realizados testes de regressão, controle de acesso e isolamento de dados entre contas distintas.

### Auditoria técnica

```bash
npm audit
npm audit --omit=dev
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.node.json
npm run build
```

Resultados da última auditoria:

- Zero vulnerabilidades conhecidas pelo npm audit.
- Zero erros e avisos de ESLint.
- Zero erros de TypeScript.
- Compilação de produção concluída com sucesso.
- Ausência de avisos relacionados ao tamanho dos chunks.

## Compilação para produção

```bash
npm run build
```

Os arquivos compilados serão disponibilizados no diretório `dist/`.

Para visualizar localmente a versão de produção:

```bash
npm run preview -- --port 8080
```

## Limitações conhecidas

- A atualização em tempo real das ocorrências ainda depende da habilitação do Supabase Realtime.
- A busca de endereços depende da disponibilidade e das políticas de utilização do Nominatim.
- A geolocalização depende das permissões do navegador e de um contexto seguro, como HTTPS ou localhost.
- A precisão da localização depende do dispositivo utilizado.
- As migrações ainda não foram integralmente validadas em um novo banco de dados.
- O projeto ainda não possui uma suíte de testes automatizados.
- Não foram realizados benchmarks completos de carregamento.
- A ausência de vulnerabilidades no npm audit não garante segurança absoluta.

## Melhorias futuras

- Implementação de testes unitários e de integração.
- Implementação de testes automatizados de ponta a ponta.
- Configuração de integração contínua (CI).
- Habilitação e validação das atualizações em tempo real.
- Aprimoramento da acessibilidade.
- Monitoramento de desempenho.
- Implementação de mecanismos de moderação de ocorrências.
- Aprimoramento das estratégias de privacidade e segurança.

## Contexto acadêmico

**Instituição:** Universidade Federal do Piauí — UFPI

**Campus:** Senador Helvídio Nunes de Barros — Picos-PI

**Curso:** Sistemas de Informação

**Alunos:** Antônio Francisco da Silva Neto, Grazielly Lima Fortaleza, Lucas Araújo Moura e Lucas Gonçalves de Jesus Pereira

**Professor:** Raí Araújo

**Disciplina:** Engenharia de Software II

**Ano:** 2026

---

Projeto acadêmico desenvolvido com foco em colaboração urbana, engenharia de software, segurança, qualidade e desempenho.
