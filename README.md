
# ViaSegura

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase)
![Leaflet](https://img.shields.io/badge/Leaflet-Mapas-199900?logo=leaflet)
![ESLint](https://img.shields.io/badge/ESLint-0_problemas-success)
![Testes](https://img.shields.io/badge/Testes_funcionais-20%2F20-success)
![Segurança](https://img.shields.io/badge/NPM_Audit-0_vulnerabilidades-success)
![Requisitos](https://img.shields.io/badge/Requisitos_principais-5%2F5-success)

## Sobre o projeto

O ViaSegura é uma aplicação web colaborativa voltada ao monitoramento e registro de ocorrências urbanas no município de Picos-PI, permitindo que os usuários compartilhem informações sobre situações que possam comprometer a segurança e a mobilidade da população.

A aplicação utiliza mapas interativos, geolocalização, filtros avançados e um painel de dados para facilitar a identificação de áreas de risco e auxiliar na tomada de decisões durante deslocamentos urbanos.

O projeto foi desenvolvido no contexto da disciplina de Engenharia de Software II, do curso de Sistemas de Informação da Universidade Federal do Piauí (UFPI), Campus Senador Helvídio Nunes de Barros.

## Objetivos

- Facilitar o compartilhamento de informações sobre ocorrências urbanas.
- Promover a colaboração entre cidadãos.
- Auxiliar na identificação de situações de risco.
- Disponibilizar informações geográficas de maneira acessível.
- Identificar áreas com maior concentração de ocorrências ativas.
- Aplicar boas práticas de engenharia, segurança e qualidade de software.

## Requisitos funcionais principais

| Código | Requisito | Situação |
|---|---|---|
| RF01 | Cadastro e autenticação de usuários | Implementado |
| RF02 | Registro de ocorrências georreferenciadas | Implementado |
| RF03 | Visualização do mapa de riscos | Implementado |
| RF04 | Filtragem por tipo, bairro e horário | Implementado |
| RF05 | Painel de compilação de dados de ocorrências ativas | Implementado |

A implementação considera o escopo acadêmico definido para o projeto.

## Funcionalidades

### Autenticação e controle de acesso

- Cadastro de usuários.
- Login e logout.
- Acesso como visitante.
- Proteção de rotas privadas.
- Isolamento de informações individuais.

### Mapa de riscos

- Mapa interativo de Picos-PI.
- Visualização de ocorrências georreferenciadas.
- Geolocalização do usuário.
- Exibição da margem de precisão da localização.
- Busca de endereços.
- Atualização automática a cada 15 segundos.
- Atualização manual.
- Visualização de informações das ocorrências.

### Registro de ocorrências

O usuário autenticado pode registrar ocorrências utilizando três métodos de localização:

1. Localização atual obtida pelo GPS.
2. Busca de endereço.
3. Seleção manual de um ponto no mapa.

O registro permite informar a categoria, descrição e bairro da ocorrência.

As ocorrências possuem períodos de validade definidos de acordo com sua categoria.

| Categoria | Tempo de exibição |
|---|---:|
| Acidente | 2 horas |
| Infraestrutura | 48 horas |
| Engarrafamento | 1 hora |
| Outros | 24 horas |

Após o período de validade, a ocorrência deixa de ser exibida nas consultas de registros ativos.

### Filtros avançados

- Filtragem por categoria.
- Filtragem por bairro.
- Filtragem por horário do registro.
- Combinação simultânea dos filtros.
- Atualização das estatísticas conforme os filtros selecionados.
- Limpeza dos filtros.
- Normalização dos nomes dos bairros para reduzir diferenças de acentuação e capitalização.

Os horários são classificados considerando o fuso horário America/Fortaleza.

| Período | Intervalo |
|---|---|
| Madrugada | 00h às 06h |
| Manhã | 06h às 12h |
| Tarde | 12h às 18h |
| Noite | 18h às 00h |

### Painel de dados

- Total de ocorrências ativas.
- Distribuição por categoria.
- Representação gráfica dos dados.
- Identificação das áreas com maior concentração de ocorrências.
- Agrupamento geográfico por células de aproximadamente 110 metros.
- Links para visualização das áreas no OpenStreetMap.
- Atualização manual e automática.
- Acesso para usuários autenticados e visitantes.

O painel apresenta informações colaborativas sobre ocorrências ativas, não constituindo uma base oficial ou histórica de acidentes.

### Funcionalidades complementares

- Gerenciamento do perfil.
- Configurações individuais.
- Gerenciamento de contatos de emergência.
- Interface responsiva.
- Feedback visual e tátil em dispositivos compatíveis.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Desenvolvimento da interface |
| TypeScript | Tipagem estática |
| Vite | Ambiente de desenvolvimento e compilação |
| Rolldown | Empacotamento e divisão de código |
| Supabase | Backend como serviço e autenticação |
| PostgreSQL | Banco de dados relacional |
| Leaflet | Visualização e interação com mapas |
| OpenStreetMap | Dados cartográficos |
| Nominatim | Busca de endereços |
| Tailwind CSS | Estilização |
| shadcn/ui | Componentes de interface |
| React Router | Gerenciamento de rotas |
| TanStack Query | Gerenciamento de consultas e cache |
| ESLint | Análise estática do código |
| Git | Controle de versão |
| GitHub | Hospedagem do repositório |

## Arquitetura do sistema

O ViaSegura utiliza uma arquitetura cliente-servidor associada ao modelo Backend as a Service (BaaS), com organização lógica em camadas.

### Camada de apresentação

Responsável pelas interfaces, páginas, formulários, mapas e componentes visuais.

### Camada de aplicação

Responsável pelo gerenciamento de estados, autenticação, filtros, regras de interação e controle de acesso às funcionalidades.

### Camada de acesso aos dados

Responsável pela comunicação com o Supabase, consultas, inserções e integração com o banco de dados.

### Backend

O Supabase disponibiliza serviços de autenticação, acesso ao banco PostgreSQL, políticas de segurança e mecanismos de validação.

### Serviços externos

O sistema utiliza OpenStreetMap, Nominatim e a API de geolocalização do navegador para fornecer funcionalidades geográficas.

```mermaid
flowchart TD
    A[Usuário] --> B[Frontend React e TypeScript]
    B --> C[Camada de apresentação]
    C --> D[Camada de aplicação]
    D --> E[Camada de acesso aos dados]
    E --> F[Supabase]
    F --> G[Supabase Auth]
    F --> H[PostgreSQL]
    H --> I[Row Level Security]
    H --> J[Restrições e validações]
    D --> K[Leaflet]
    K --> L[OpenStreetMap]
    D --> M[Nominatim]
    D --> N[API de Geolocalização]
```

A organização em camadas é lógica. O frontend também se comunica diretamente com serviços geográficos externos.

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
│   │   ├── Auth.tsx
│   │   ├── Contacts.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Index.tsx
│   │   ├── Map.tsx
│   │   ├── NotFound.tsx
│   │   ├── Profile.tsx
│   │   ├── Report.tsx
│   │   └── Settings.tsx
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
- Permissão de acesso ao repositório.

O ambiente utilizado durante a validação foi o Node.js 26.14.0.

### 1. Clonar o repositório

```bash
git clone https://github.com/caaszlu/ViaSegura.git
cd ViaSegura
```

O repositório é privado e exige autorização de acesso.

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

Substitua os valores pelos dados do projeto Supabase utilizado.

Utilize exclusivamente uma chave publicável no frontend. Nunca utilize uma chave secreta ou service_role em variáveis VITE_.

### 4. Configurar o banco de dados

Crie um projeto no Supabase e aplique as migrations disponíveis em `supabase/migrations/`, respeitando sua ordem cronológica.

Caso utilize outro projeto Supabase, ajuste também o identificador presente em `supabase/config.toml`.

Configure as URLs de autenticação de acordo com o ambiente utilizado.

As migrations devem ser verificadas antes de sua aplicação em um novo ambiente.

Não execute novamente migrations que já foram aplicadas ao banco.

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

As credenciais de autenticação são gerenciadas pelo Supabase Auth, separadamente das informações de perfil.

### Estrutura das ocorrências

| Campo | Finalidade |
|---|---|
| id | Identificador da ocorrência |
| user_id | Identificador do autor |
| type | Categoria |
| description | Descrição opcional |
| latitude | Latitude |
| longitude | Longitude |
| neighborhood | Bairro opcional |
| created_at | Data e horário do registro |
| expires_at | Data e horário de expiração |

### Migrations

O projeto possui sete migrations SQL versionadas.

| Migration | Finalidade |
|---|---|
| 20251105235354 | Estrutura original |
| 20251105235440 | Complementação da estrutura original |
| 20251105235511 | Complementação da estrutura original |
| 20261202000000 | Reforço das permissões de segurança |
| 20261202000001 | Validação dos dados de entrada |
| 20261202000002 | Infraestrutura de notificações |
| 20261202150000 | Inclusão do bairro nas ocorrências |

A infraestrutura de notificações via Broadcast foi adicionada, mas sua entrega automática a partir do banco não foi confirmada durante os testes.

A atualização periódica das ocorrências a cada 15 segundos foi adotada como mecanismo funcional de sincronização.

## Segurança e privacidade

Durante o desenvolvimento e a manutenção, foram implementadas melhorias de segurança, incluindo:

- Atualização de dependências vulneráveis.
- Row Level Security nas quatro tabelas públicas.
- Isolamento dos dados privados entre usuários.
- Restrição de acesso às rotas privadas.
- Controle das funcionalidades disponíveis para visitantes.
- Restrição da leitura do identificador do autor das ocorrências.
- Validação de dados de entrada no banco.
- Escape de conteúdo textual em popups do mapa para mitigar XSS.
- Proteção dos arquivos de ambiente pelo Git.
- Separação entre configurações locais e exemplos públicos.
- Versionamento das alterações de segurança.

### Controle de acesso

| Funcionalidade | Visitante | Autenticado |
|---|---|---|
| Visualizar mapa | Sim | Sim |
| Utilizar filtros | Sim | Sim |
| Consultar painel de dados | Sim | Sim |
| Registrar ocorrências | Não | Sim |
| Gerenciar perfil | Não | Sim |
| Gerenciar configurações | Não | Sim |
| Gerenciar contatos | Não | Sim |

### Verificação das permissões

| Verificação | Resultado |
|---|---|
| RLS em emergency_contacts | Ativado |
| RLS em occurrences | Ativado |
| RLS em profiles | Ativado |
| RLS em user_settings | Ativado |
| Leitura de bairro por visitantes | Permitida |
| Leitura de bairro por autenticados | Permitida |
| Leitura de user_id por visitantes | Bloqueada |
| Leitura de user_id por autenticados | Bloqueada |

As descrições, bairros e coordenadas das ocorrências ativas permanecem publicamente consultáveis por meio da API.

Informações pessoais ou sensíveis não devem ser incluídas nesses registros.

## Atributos de qualidade

| Atributo | Implementação | Evidência |
|---|---|---|
| Segurança | RLS, controle de acesso, validação e atualização de dependências | Zero vulnerabilidades conhecidas pelo npm audit e RLS nas quatro tabelas |
| Desempenho | Lazy Loading, divisão de código e consultas de ocorrências ativas | Redução de 56,63% no JavaScript principal |
| Manutenibilidade | TypeScript, organização modular e ESLint | Zero erros e avisos de ESLint |
| Usabilidade | Interface responsiva, filtros e métodos alternativos de localização | Testes funcionais manuais aprovados |
| Precisão da localização | GPS, busca de endereço e seleção manual | Validação funcional da posição selecionada |

Não foram realizados benchmarks completos de carregamento, estudos formais de usabilidade ou medições sistemáticas da precisão geográfica.

## Otimizações realizadas

- Atualização do Vite e de suas dependências.
- Remoção de dependências identificadas como não utilizadas.
- Implementação de Lazy Loading nas páginas.
- Divisão dos arquivos JavaScript em chunks.
- Separação dos módulos do Supabase em um bundle independente.
- Compartilhamento da biblioteca Leaflet entre as páginas que utilizam mapas.
- Correção das dependências de hooks do React.
- Adequação dos componentes ao React Fast Refresh.
- Correção dos problemas identificados pelo ESLint.
- Validação da tipagem com TypeScript.

## Resultados comparativos

Resultados registrados em 2 de dezembro de 2026.

| Indicador | Antes | Depois | Redução |
|---|---:|---:|---:|
| Vulnerabilidades identificadas pelo npm audit | 25 | 0 | 100% |
| Erros de ESLint | 6 | 0 | 100% |
| Avisos de ESLint | 10 | 0 | 100% |
| JavaScript principal | 765,37 kB | 331,92 kB | 56,63% |
| JavaScript principal compactado (gzip) | 226,81 kB | 106,91 kB | 52,86% |

### Evolução do bundle principal

```mermaid
xychart-beta
    title "Evolução do JavaScript principal (kB)"
    x-axis ["Original", "Vite 8", "Lazy Loading", "Final"]
    y-axis "Tamanho em kB" 0 --> 800
    bar [765.37, 756.82, 500, 331.92]
```

### Distribuição dos principais arquivos JavaScript

| Arquivo | Tamanho | Gzip |
|---|---:|---:|
| Principal | 331,92 kB | 106,91 kB |
| Supabase | 160,77 kB | 41,03 kB |
| Leaflet | 148,72 kB | 43,40 kB |
| Dashboard | 15,32 kB | 5,47 kB |
| Map | 15,40 kB | 5,71 kB |
| Report | 9,23 kB | 3,52 kB |

A última compilação processou 1.803 módulos em 4,85 segundos, sem avisos relacionados a arquivos JavaScript acima de 500 kB.

Os percentuais apresentados correspondem ao arquivo JavaScript principal, não ao volume total de dados transferidos nem ao tempo real de carregamento da aplicação.

## Testes e validação

O projeto passou por diferentes etapas de testes funcionais manuais, testes de regressão, controle de acesso e isolamento de dados entre contas distintas.

Uma etapa anterior de validação da versão compilada apresentou 13 de 13 testes funcionais aprovados.

Após a implementação dos filtros avançados e dos novos métodos de localização, foram realizados mais 20 testes funcionais no ambiente de desenvolvimento.

### Validação funcional final

| ID | Funcionalidade testada | Resultado esperado | Resultado obtido | Status |
|---|---|---|---|---|
| CT01 | Abertura do formulário | Formulário disponível | Abriu normalmente | Aprovado |
| CT02 | Mapa de seleção | Mapa carregado | Mapa carregado | Aprovado |
| CT03 | Localização por GPS | Posição atual selecionada | Posição selecionada | Aprovado |
| CT04 | Busca de endereço | Local pesquisado selecionado | Local encontrado | Aprovado |
| CT05 | Seleção manual | Ponto escolhido marcado | Ponto marcado | Aprovado |
| CT06 | Registro em outro local | Ocorrência na posição escolhida | Posição correta | Aprovado |
| CT07 | Registro com bairro | Bairro armazenado | Registro concluído | Aprovado |
| CT08 | Registro sem bairro | Registro permitido | Registro concluído | Aprovado |
| CT09 | Filtros avançados | Controles disponíveis | Controles exibidos | Aprovado |
| CT10 | Bairro no popup | Bairro apresentado ao autenticado | Bairro exibido | Aprovado |
| CT11 | Filtro por bairro | Ocorrências do bairro selecionado | Filtragem correta | Aprovado |
| CT12 | Filtro por horário | Ocorrências do período selecionado | Filtragem correta | Aprovado |
| CT13 | Filtro por tipo | Ocorrências da categoria selecionada | Filtragem correta | Aprovado |
| CT14 | Filtros combinados | Aplicação simultânea dos filtros | Filtragem correta | Aprovado |
| CT15 | Estatísticas filtradas | Contagem correspondente aos filtros | Contagem correta | Aprovado |
| CT16 | Limpeza dos filtros | Retorno à seleção padrão | Filtros restaurados | Aprovado |
| CT17 | Acesso como visitante | Utilização dos filtros permitida | Acesso permitido | Aprovado |
| CT18 | Atualização automática | Atualização periódica das ocorrências | Atualização observada | Aprovado |
| CT19 | Dashboard | Painel de dados disponível | Painel funcional | Aprovado |
| CT20 | Responsividade | Interface utilizável em telas pequenas | Interface funcional | Aprovado |

**Resultado: 20 de 20 testes funcionais aprovados.**

Os testes foram executados manualmente. O projeto ainda não possui uma suíte automatizada completa.

### Auditoria técnica

```bash
npm audit
npm audit --omit=dev
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.node.json
npm run build
```

Resultados da última validação técnica:

- Zero vulnerabilidades conhecidas pelo npm audit.
- Zero erros e avisos de ESLint.
- Zero erros de TypeScript na configuração da aplicação.
- Compilação de produção concluída com sucesso.
- Ausência de avisos relacionados ao tamanho dos chunks.

Os registros fictícios utilizados durante os testes foram removidos do banco após a validação.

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

- A sincronização automática utiliza consultas periódicas a cada 15 segundos, não atualização instantânea comprovada.
- A entrega automática das notificações Broadcast originadas no banco ainda não foi validada.
- O dashboard utiliza ocorrências ativas, sem análise histórica.
- Os bairros são informados ou confirmados pelos usuários.
- A lista de bairros dos filtros depende das ocorrências ativas cadastradas.
- O sistema não valida automaticamente os limites geográficos oficiais de Picos.
- A busca de endereços depende da disponibilidade e das políticas de utilização do Nominatim.
- A geolocalização depende das permissões do navegador e de um contexto seguro, como HTTPS ou localhost.
- A precisão da localização depende do dispositivo utilizado.
- As migrations ainda não foram integralmente validadas em um novo banco de dados.
- O projeto ainda não possui uma suíte de testes automatizados completa.
- Não foram realizados benchmarks completos de carregamento.
- A ausência de vulnerabilidades no npm audit não garante segurança absoluta.
- As informações são colaborativas e não substituem registros oficiais ou serviços de emergência.

## Melhorias futuras

- Implementação de testes unitários e de integração.
- Implementação de testes automatizados de ponta a ponta.
- Configuração de integração contínua (CI).
- Validação das notificações em tempo real.
- Validação geográfica dos limites municipais.
- Padronização dos bairros por meio de dados geográficos oficiais.
- Implementação de análises históricas.
- Aprimoramento da acessibilidade.
- Monitoramento de desempenho.
- Implementação de mecanismos de moderação de ocorrências.
- Aprimoramento das estratégias de privacidade e segurança.

## Contexto acadêmico

**Instituição:** Universidade Federal do Piauí — UFPI

**Campus:** Senador Helvídio Nunes de Barros — Picos-PI

**Curso:** Sistemas de Informação

**Disciplina:** Engenharia de Software II

**Professor:** Raí Araújo

**Ano:** 2026

### Grupo

- Antônio Francisco da Silva Neto
- Grazielly Lima Fortaleza
- Lucas Araújo Moura
- Lucas Gonçalves de Jesus Pereira

---

Projeto acadêmico desenvolvido para auxiliar na identificação colaborativa de riscos urbanos no município de Picos-PI.
