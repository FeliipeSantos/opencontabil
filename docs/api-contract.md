# Contrato da API

Referência do comportamento HTTP do sistema, que o backend (`backend/`) precisa respeitar e que o frontend (`frontend/`) usa. Os testes em `tests/contract/` (na máquina de desenvolvimento) verificam exatamente isto, fazendo pedidos HTTP ao servidor:

```bash
node tests/run-contract.js
```

Outro servidor qualquer: `TEST_SERVER_CMD` (comando) e `TEST_SERVER_CWD` (pasta).

## 1. Processo

O servidor de testes é iniciado como processo filho. Ele precisa:

| Item | Regra |
|---|---|
| `PORT` | Porta de escuta; `0` = porta livre escolhida pelo sistema |
| `HOST` | Endereço de escuta (vazio = todas as interfaces) |
| `DB_PATH` | Caminho do SQLite. O servidor exige as tabelas já criadas (`flask db upgrade`, aplicado manualmente) e, sem elas, termina com código ≠ 0 pedindo esse comando |
| `INTEL_SCHEDULER=off` | A coleta diária automática fica desligada (`schedulerEnabled: false`) |
| `APP_ENV=production` | Exige usuário real no banco e marca o cookie como `Secure` (`NODE_ENV` ainda é aceito) |
| `SESSION_TTL_HOURS` | Duração da sessão sem uso (padrão 8) |
| `TRUST_PROXY=true` | Usa o primeiro IP do `X-Forwarded-For` no limite de login |
| `COOKIE_SECURE` | `true`/`false` força o atributo `Secure` |
| Saída ao iniciar | Uma linha contendo `localhost:<porta real>` (ex.: `Servidor rodando em http://localhost:8080`) |
| Sem usuários em produção | Termina com código ≠ 0 e a mensagem `Nenhum usuário no banco. Crie o primeiro com: ...` |
| `admin` com senha `admin` em produção | Termina com código ≠ 0 e a mensagem `O usuário de desenvolvimento admin/admin existe neste banco...` |
| Sem usuários em desenvolvimento | Cria `admin`/`admin` |
| `SIGTERM` | Encerra em poucos segundos, esperando até 25 s uma coleta em andamento |

O banco é compartilhado entre as implementações: as tabelas `core_*`, `projects_*`, `intel_*` e `clients_*` e o formato dos dados gravados (veja `lib/migrations/`) fazem parte do contrato.

## 2. Regras gerais

- **Respostas:** sempre JSON (`Content-Type: application/json`). Erros têm o formato `{ "error": "mensagem em português" }`.
- **Sessão:** toda rota em `/api/` exige sessão válida, exceto `/api/auth/*`. Sem sessão a resposta é `401 { "error": "Sessão expirada ou inexistente" }`. Cabeçalhos como `X-User` nunca identificam o usuário.
- **Escritas:** `POST`, `PUT` e `DELETE` em `/api/` (fora de `/api/auth/*`) exigem `Content-Type: application/json`. Sem ele: `415 { "error": "Envie o conteúdo como application/json" }`. É a proteção contra CSRF.
- **JSON inválido:** no corpo, responde `400`.
- **Corpo grande demais:** responde `413`. Os limites são 4 KB no login, 2 MB por projeto e 100 KB no módulo Publicações.
- **Rota inexistente:** em `/api/` responde `404 { "error": "Rota não encontrada" }`.
- **Erro inesperado:** responde `500` com mensagem genérica, sem detalhes internos.
- **`OPTIONS`:** responde `204`, sem cabeçalhos CORS. O app é servido pelo mesmo endereço da API.
- **Cabeçalhos de segurança:** em toda resposta: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin` e a `Content-Security-Policy` atual (`script-src 'self'`, Google Fonts liberado em `style-src`/`font-src`).

## 3. Saúde

| Rota | Resposta |
|---|---|
| `GET /healthz` | `200 { "status": "ok" }`, sem login |

## 4. Autenticação: `/api/auth`

| Rota | Corpo | Resposta |
|---|---|---|
| `GET /session` | — | `200 { "user": "nome" }` ou `401` |
| `POST /login` | `{ "username", "password" }` | `200 { "user": "nome" }` e `Set-Cookie`; `401 { "error": "Usuário ou senha incorretos." }`; `429 { "error": "Muitas tentativas. Tente novamente em N min." }` |
| `POST /logout` | — | `200 { "success": true }` e cookie apagado (`Max-Age=0`); remove a sessão do banco |

**Cookie da sessão:**
- **Formato:** `sid=<token>; HttpOnly; SameSite=Strict; Path=/; Max-Age=<segundos>`, mais `; Secure` em produção.
- **Token:** aleatório de 32 bytes em base64url.
- **No banco:** `core_sessions.token_hash` guarda só o SHA-256 (hex) do token, com `expires_at` em milissegundos.
- **Expiração:** a cada uso, a validade é renovada (`SESSION_TTL_HOURS`), no máximo uma vez por minuto.

**Senhas:**
- **Formato:** `scrypt$<salt base64url>$<hash base64url>`, com salt de 16 bytes e hash de 64 bytes.
- **Parâmetros do scrypt:** N=16384, r=8, p=1. Outra implementação precisa usar os mesmos, para as senhas atuais continuarem valendo.

**Limite de tentativas:**
- **Regra:** 5 falhas por IP em 15 minutos bloqueiam o login daquele IP, mesmo com a senha certa.
- **Mensagem:** usuário inexistente e senha errada recebem a mesma.
- **Sucesso:** um login correto zera as falhas daquele IP.

**Login:** é o e-mail da pessoa. Quando o texto digitado não existe como está, o login tenta de novo em minúsculas (`Ana@Exemplo.com` entra como `ana@exemplo.com`).

### Notificações: `/api/notifications`

| Método e rota | Resposta |
|---|---|
| `GET /api/notifications/seen` | `{ seenAt }`: quando o usuário abriu a central de notificações pela última vez (`null` se nunca abriu). |
| `PUT /api/notifications/seen` | Marca agora como a última visita e devolve `{ seenAt }`. |

- **Itens:** vêm de cada módulo (publicações críticas dos últimos 30 dias, avisos do Calendário); o sino conta como novos os que apareceram depois de `seenAt`.

### Meu perfil: `/api/profile`

| Método e rota | Resposta |
|---|---|
| `GET /api/profile` | `{ user, name, avatar, createdAt, pinEnabled }`. `name` é o nome de exibição (`null` sem nome). |
| `PUT /api/profile` `{ name, avatar }` | Salva nome e avatar e devolve o perfil. |
| `GET /api/profile/avatar` | A foto enviada (`image/png`, `image/jpeg` ou `image/webp`); `404` sem foto. |
| `POST /api/profile/password` `{ currentPassword, newPassword }` | `200 { user }`. Encerra as outras sessões do usuário e mantém a que fez a troca. |
| `POST /api/profile/username` `{ currentPassword, newUsername }` | `200 { user }` com o novo login. O login é o e-mail da pessoa, guardado em minúsculas. Sessões, favoritos, notificações e o `updated_by` dos registros passam para o novo nome. |

- **Senha atual:** as trocas e o PIN pedem a senha atual. Errada: `400 { "error": "Senha atual incorreta." }` (nunca `401`, que a tela trata como sessão expirada).
- **Limite:** as senhas atuais erradas contam no mesmo limite do login (5 por IP em 15 minutos); passando dele, `429`.
- **Avatar:** `null` (a tela mostra as iniciais), `{ kind: "preset", seed }` (ilustração desenhada pela tela a partir da semente, `^[\w-]{1,64}$`) ou `{ kind: "image", url }` (foto enviada; o `url` muda a cada troca). No `PUT`, envie `{ kind: "upload", dataUrl }` para uma foto nova (JPG, PNG ou WebP de até 512 KB, conferida pela assinatura do arquivo) ou `{ kind: "image" }` para manter a atual.
- **Nome:** até 80 caracteres; vazio volta a `null`.
- **Validação (`400`):** nova senha com pelo menos 10 caracteres; novo login precisa ser um e-mail válido (`E-mail inválido.`), diferente do atual e ainda não usado.

### Integrações: `/api/integrations`

Serviços externos da instalação, em Ajustes > Integrações. O Assistente de IA usa a **assinatura da própria pessoa**: Claude (Pro ou Max) ou ChatGPT (Plus ou Pro), pelas ferramentas oficiais Claude Code e Codex instaladas no servidor. Nesses dois não há chave de API, e o app nunca vê nem guarda credenciais: o login é feito na página oficial de cada serviço e fica com a ferramenta, na pasta `AI_HOMES_DIR` (padrão: `ai-homes` ao lado do banco). O terceiro tipo, **Gemini**, usa a chave de API gratuita da pessoa (Google AI Studio), guardada no banco.

| Método e rota | Resposta |
|---|---|
| `GET /api/integrations/ai` | `{ activeProvider, providers: [{ id, name, plan, kind, installed, connected, account, error }], login }`. `id` é `claude`, `codex` ou `gemini`; `kind` é `cli` (assinatura) ou `key` (chave de API; `account` mostra só os últimos dígitos, a chave nunca volta); `activeProvider` é `claude` até outro ser escolhido; `?fresh=1` confere de novo com as ferramentas (sem isso, a situação vale por 30 segundos) |
| `PUT /api/integrations/ai/active` `{ provider }` | Escolhe a IA usada pelo Resumo IA. `400` tipo desconhecido |
| `POST /api/integrations/ai/:provider/login` | Começa o login oficial e devolve o status com `login = { provider, state, url, code, needsCode, message }`. ChatGPT: abrir `url` e digitar `code` (vale 15 minutos). Claude: abrir `url` e colar aqui o código que a página mostra (`needsCode`). `400` se a ferramenta não está instalada; `404` tipo desconhecido |
| `POST /api/integrations/ai/:provider/login/code` `{ code }` | Claude: envia o código colado. `400` sem login esperando código |
| `DELETE /api/integrations/ai/:provider/login` | Cancela o login em andamento |
| `POST /api/integrations/ai/:provider/logout` | Desconecta a assinatura: a ferramenta sai da conta e a pasta do login é apagada. No Gemini, apaga a chave |
| `PUT /api/integrations/ai/:provider/key` `{ key }` | Gemini: confere a chave com o Google e a salva. `400` chave recusada, sem acesso ao Google ou tipo que não usa chave (o `login` do Gemini também responde `400`) |

- **Gemini:** modelo `gemini-flash-latest` (troca com `AI_GEMINI_MODEL`), chamado em `generateContent` com resposta em JSON e o formato do resumo nas instruções (o esquema imposto no pedido faz alguns modelos travarem). Se o modelo estiver sobrecarregado (`503`), sem cota (`429`), fora do ar, demorar mais de 2 minutos ou responder fora do formato, o pedido passa para os reservas de `AI_GEMINI_FALLBACK_MODELS` (padrão: `gemini-3-flash-preview`, `gemini-flash-lite-latest`, `gemini-2.5-flash`); o resumo mostra o modelo que respondeu. No plano gratuito o Google pode usar o que é enviado para melhorar os produtos dele, e o limite gratuito estourado vira erro no resumo (`429`).
- **`login.state`:** `starting`, `waiting` (esperando a pessoa na página), `checking`, `success`, `failed` (com `message`) ou `canceled`. A tela consulta o status a cada 2 segundos enquanto o login está aberto.
- **Uma pessoa:** é para usar só a própria assinatura. Os termos da Anthropic permitem entrar no Claude Code oficial com a própria assinatura, mas não oferecer esse login a outras pessoas; a OpenAI indica o login do ChatGPT para "trusted runners" (máquinas de confiança).

### PIN da Gestão Contábil: `/api/profile/pin`

Clientes, Recebimentos e Geração de DAS (tudo em `/api/clients`) podem pedir um PIN, definido em Ajustes > Perfil.

| Rota | Resposta |
|---|---|
| `GET /api/profile/pin` | `{ enabled, unlocked }`. Sem PIN, `unlocked` é sempre `true` |
| `POST /api/profile/pin` `{ currentPassword, pin }` | Define ou troca o PIN e devolve o status. Bloqueia a Gestão Contábil em todas as sessões, inclusive a que fez a troca. `400 O PIN precisa ter de 4 a 8 números.` |
| `POST /api/profile/pin/remove` `{ currentPassword }` | Remove o PIN (também serve para quem esqueceu o PIN) |
| `POST /api/profile/pin/unlock` `{ pin }` | Abre a Gestão Contábil nesta sessão. `400 PIN incorreto.`; `429` depois de 5 erros em 15 minutos (o mesmo limite do login, por IP) |
| `POST /api/profile/pin/lock` | Fecha a Gestão Contábil nesta sessão. A tela chama ao abrir o sistema, ao sair da Gestão Contábil e ao fechar a página |

- **Bloqueada:** com PIN e sem abrir, toda rota em `/api/clients` responde `423 { "error": "A Gestão Contábil está bloqueada. Digite o PIN para abrir.", "pinRequired": true }` e a tela pede o PIN.
- **Sempre bloqueada:** o PIN é pedido a cada entrada na Gestão Contábil. Fica aberta só enquanto a pessoa navega entre Clientes, Recebimentos e Geração de DAS na mesma sessão de login. Bloqueia de novo ao ir para outro módulo, ao recarregar ou fechar a página, ao sair do sistema, quando o PIN é trocado e depois de 30 minutos sem chamar `/api/clients`.
- **No banco:** `core_users.pin_hash` (scrypt, como a senha) e `core_sessions.pin_unlocked_at`.

## 5. Portal de Projetos: `/api/projects`

| Rota | Resposta |
|---|---|
| `GET /api/projects` | `200 [projeto, ...]` na ordem de exibição |
| `PUT /api/projects/:id` | Cria (`201`) ou atualiza (`200`): `{ "success": true, "id", "result": "created" \| "updated" }`. Projeto novo vai para o fim da lista |
| `DELETE /api/projects/:id` | `200 { "success": true, "id" }`; `404 { "error": "Projeto não encontrado" }` |

- **Formato do projeto:** cada projeto é um documento JSON livre, devolvido exatamente como foi salvo.
- **Validação (`400`):**
  - **Objeto:** precisa ser um objeto. Lista ou valor solto dão `Projeto inválido`.
  - **`id`:** `^[\w-]{1,100}$`. Se faltar no corpo, vem do endereço. Se diferir do endereço: `O identificador do projeto não confere com o endereço`.
  - **`name`:** obrigatório, até 300 caracteres.
  - **`activities`:** quando existir, precisa ser uma lista.
- **Erro:** nada é gravado.
- **No banco:** `projects_projects(id, name, data, position, created_at, updated_at, updated_by)`, com `updated_by` = usuário da sessão.
- **Não existe:** `POST /api/projects` (salvar a lista inteira) responde `404`.

### Quadros (Kanban): `/api/boards`

Módulo Quadros, no grupo Controle: quadros no estilo do Trello, com listas e cartões. Cada quadro é salvo inteiro, como um documento.

| Rota | Resposta |
|---|---|
| `GET /api/boards` | `[{ id, name, color, lists, cards, updatedAt }]` na ordem de criação (`lists` e `cards` são contagens) |
| `GET /api/boards/:id` | O quadro completo. `404` se não existe |
| `PUT /api/boards/:id` | Cria ou atualiza o quadro: `201`/`200 { id, result: "created" \| "updated", updatedAt }`. `400` para quadro inválido, nome vazio ou `id` diferente do endereço; `413` acima de 4 MB |
| `DELETE /api/boards/:id` | Exclui o quadro e os cartões dele. `404` se não existe |

- **Quadro:** `{ id, name, color, labels: [{ id, name, color }], lists: [{ id, title, cards: [Cartão] }], createdAt }`. Campos fora desse formato são recusados.
- **Cartão:** `{ id, title, description, labelIds, due ("AAAA-MM-DD" ou null), dueDone, checklist: [{ id, text, done }], completed, archived, comments: [{ id, author, text, createdAt, editedAt }], activity: [{ id, author, text, createdAt }], createdAt }`. `activity` é o histórico escrito pela tela (criou, moveu, concluiu), até 200 eventos; até 500 comentários por cartão.
- **Cores:** `blue`, `green`, `orange`, `purple`, `red` e `gray`.
- **Limites:** nome até 120 caracteres; até 100 listas, 1000 cartões por lista, 30 etiquetas e 200 itens de checklist por cartão.
- **No banco:** `boards_boards`, uma linha por quadro com o documento em `data`.

## 6. Publicações: `/api/intelligence`

### Catálogo e configurações

| Rota | Resposta |
|---|---|
| `GET /sources` | Lista das 12 fontes: `{ id, name, url, method, collectable, coverage, defaultSubjects?, enabled, status, count }`. `status` é `{ lastSuccessAt, lastError, lastErrorAt }` ou `null` |
| `GET /subjects` | Lista dos 17 assuntos: `{ id, name, keywords, enabled, count }` |
| `GET /rules` | Lista de textos que explicam as regras de classificação |
| `GET /settings` | `{ runTime: "HH:MM", enabledSources: [], enabledSubjects: [] }`. O campo interno `knownSources` não aparece |
| `PUT /settings` | Mesmos campos, todos opcionais. Responde as configurações resultantes. `400` para `Horário inválido (use HH:MM)`, `Lista de fontes inválida` ou `Lista de assuntos inválida` |

Fonte que entra no catálogo depois vem ativada. As escolhas do usuário para as fontes que já existiam são mantidas.

### Publicações

| Rota | Resposta |
|---|---|
| `GET /publications` | `{ total, items: [publicação] }` |
| `GET /publications/:id` | Publicação com `fullText` (só nesta rota), ou `404 { "error": "Publicação não encontrada" }` |

**`fullText` de `/publications/:id`:** o texto completo do ato, lido depois da coleta (DOU, Legislação Federal via DOU e CONFAZ).
- **Lido:** `{ status: "ok", url, text, points: [{ ref, text, highlights: [valores] }], basis, effective: { ref, text, items: [texto] } | null }`, extraído por regras. `effective` é o artigo da vigência. `basis` diz o que são os `points`:
  - **`values`:** dispositivos com valores em R$, percentuais, prazos, quantidades e datas.
  - **`provisions`:** o ato não traz valores; são os seus principais dispositivos (caput dos artigos ou cláusulas).
  - **`fields`:** texto sem artigos (ex.: Solução de Consulta); são as linhas "Rótulo: valor".
- **Sem texto:** `{ status: "pending" }` (ainda não buscado), `{ status: "unavailable" }` (notícias, projetos de lei e portais, que não têm texto completo) ou `{ status: "error" }` (falhou; cada coleta refaz até 40, e `flask intel fulltext` refaz todas).
| `GET /summary` | `{ totals: { publications, critical, recent, reform }, recentDays: 7, byCategory: [{ id, name, count }], recentItems: [até 6 publicações], lastRun, schedulerEnabled, nextRunAt }` |

**Filtros de `/publications`:**
- **`subject`:** um id ou vários separados por vírgula (qualquer um deles).
- **Outros:** `relevance` (`critica`, `alta`, `media`, `baixa`), `source`, `from` e `to` (`AAAA-MM-DD`), `run` (id da execução), `q` (texto, sem diferenciar acentos nem maiúsculas) e `read` (`no`: só as não lidas pelo usuário da sessão, sem as ignoradas; `yes`: só as lidas; `ignored`: só as ignoradas).
- **Paginação:** `limit` (1 a 200, padrão 50) e `offset`.
- **Ordem:** mais recentes primeiro, por `publishedAt`, `publishedTime` e `collectedAt`.
- **Sem data de publicação:** o item fica fora do filtro `from` e dentro do `to`.
- **Erros (`400`):** `Assunto inválido`, `Relevância inválida`, `Fonte inválida`, `Período inválido`, `Execução não encontrada` ou `Filtro de leitura inválido`.

**Publicação:**
- **Campos:** `{ id, sourceId, externalId, hash, title, url, publishedAt, publishedTime, excerpt, actType, organ, subjects, relevance, normType, effectiveDate, collectedAt, runId, favorite, read }`. `favorite`, `read` e `readStatus` valem para o usuário da sessão: `read` é `true` para lidas e ignoradas, e `readStatus` é `"read"`, `"ignored"` ou `null`.
- **`normType`:** `"Projeto de lei"`, `"Comunicado informativo"`, `"Documento técnico"` (Notas Técnicas: leiaute e regras de validação, não são normas), `"Norma vigente"`, `"Norma com vigência futura"` ou `"Norma publicada (vigência não identificada no trecho)"`.
- **Classificação:** quando existe, inclui `classificationReason: { actType, actLabel, weight, reformBonus, reformSubjects, score, subjects: [{ id, via: "source" | "keywords", terms }] }`.

### Resumo IA (sob demanda)

| Método e rota | Resposta |
|---|---|
| `GET /api/intelligence/publications/:id/ai-summary` | `{ status: "none" }` antes de pedir; depois `{ status, provider, providerName, providerKind, model, summary, partial, error, requestedBy, updatedAt, outdated }`. `404` publicação inexistente |
| `POST /api/intelligence/publications/:id/ai-summary` | Pede o resumo (ou "Gerar de novo") com a IA escolhida em Integrações: `202` com `status: "pending"`. `400` se a ferramenta não está instalada, a assinatura não está conectada ou falta a chave do Gemini |

- **Só quando pedido:** nada é gerado na coleta. O resumo fica salvo e aparece nas próximas aberturas; um novo só sai com outro `POST`. Um pedido por vez no servidor.
- **`status`:** `pending` (a tela consulta a cada 3 segundos), `ok` ou `error` (com `error`). Um `pending` com mais de 10 minutos foi interrompido e aparece como `error`.
- **`summary`:** `{ tipo, do_que_se_trata, quem_e_afetado, quem_nao_e_afetado, o_que_muda, o_que_fazer, prazos, vigencia, confianca, motivo_confianca, informacoes_faltando }`. Cada ponto traz `origem`: `fonte` (escrito na publicação, com o `trecho` exato) ou `contexto` (conhecimento geral da IA, `trecho` vazio). Um trecho que não está no texto enviado vira `contexto`, e um prazo sem trecho perde a data.
- **Entrada:** título, órgão, data, fonte, tipo de ato, assuntos, trecho e o texto oficial completo, quando existe (até 120 mil caracteres; acima disso vai a primeira parte e `partial` fica `true`). `outdated` fica `true` quando esse conteúdo mudou depois do resumo.
- **No banco:** `intel_ai_summaries`, uma linha por publicação.

### Favoritos (por usuário)

| Rota | Resposta |
|---|---|
| `GET /favorites` | Publicações favoritas do usuário da sessão, com `favoritedAt`, das mais recentes para as mais antigas |
| `POST /favorites` | Corpo `{ "publicationId" }`. `201` na primeira vez, `200` se já era favorita: `{ publicationId, favorite: true }`. `404` se a publicação não existe |
| `DELETE /favorites/:id` | `200 { publicationId, favorite: false }` (idempotente) |

### Lidas (por usuário)

| Rota | Resposta |
|---|---|
| `POST /reads` | Corpo `{ "publicationIds": [...], "status"?: "read" \| "ignored" }` (1 a 200; padrão `read`). Marca as que existem, trocando a situação anterior: `200 { marked }` (quantas mudaram). Ignorada: não lida, mas fora das não lidas |
| `POST /reads/all` | Marca como lidas todas as publicações dos filtros de `/publications` passados no endereço (não só a página carregada): `200 { marked }`. As ignoradas continuam ignoradas |
| `DELETE /reads/:id` | `200 { publicationId, read: false }` (idempotente) |

- **Ao abrir:** a tela marca como lida a publicação aberta no painel de detalhes (e a mesma norma vinda de outras fontes, quando aparece agrupada).
- **`/summary`:** `totals.unread` conta as publicações ainda não lidas pelo usuário.
- **No banco:** `intel_reads`, uma linha por usuário e publicação, com `status` `read` ou `ignored`; sai junto com a publicação ou o usuário.

### Coletas

| Rota | Resposta |
|---|---|
| `GET /status` | `{ running, lastRun, schedulerEnabled, nextRunAt }` |
| `POST /runs` | `202 { "started": true }`. A coleta roda em segundo plano |
| `GET /runs` | Últimas 50 execuções, das mais recentes para as mais antigas |

**`POST /runs`:**
- **Coleta em andamento (`409`):** `{ "error": "Já existe uma coleta em andamento" }`. Vale para qualquer processo: uma execução `running` iniciada há menos de 15 minutos. Uma mais antiga é considerada interrompida e não bloqueia.
- **Intervalo mínimo (`429`):** `{ "error": "Aguarde N s para executar novamente" }`. São 60 s desde o fim da última execução **manual**. As agendadas e as do comando não contam.
- **Registro:** a execução é gravada com `trigger: "manual"` e `requestedBy` = usuário da sessão.

**Execução:**
- **Campos:** `{ id, trigger: "scheduled" | "manual" | "cli", requestedBy, startedAt, finishedAt, status: "running" | "success" | "partial" | "failed", newCount, duplicateCount, error, sources: [resultado por fonte] }`.
- **Resultado por fonte:** `{ sourceId, status: "success" | "error", fetched, invalid, relevant, newCount, duplicateCount, error, durationMs }`.

**Gravação:** publicações, situação das fontes e o resultado da execução são gravados numa única transação. São mantidas as 200 execuções mais recentes.

## 7. Calendário: `/api/reforma`

Liberado para todo usuário conectado, como os outros módulos.

| Rota | Resposta |
|---|---|
| `GET /status` | `{ running, lastRun, schedulerEnabled, runTime, nextRunAt, totals: { documents, versions, newThisMonth, changedThisMonth, pendingAnalysis, pendingFiles }, kinds: { id: nome }, sources: [{ id, name, url, method, note, documents, last }] }` |
| `GET /runs` | Últimas 30 sincronizações: `[{ id, trigger, requestedBy, startedAt, finishedAt, status, newDocuments, newVersions, filesDownloaded, error }]` |
| `GET /runs/:id` | Uma sincronização com `sources: [{ sourceId, checkedAt, status, fetched, newDocuments, newVersions, error, durationMs }]` |
| `POST /runs` | `202 { started: true }`; `409` se já há uma em andamento; `429` se a última manual terminou há menos de 2 minutos |
| `GET /documents` | `{ total, items: [documento] }`; filtros `source`, `kind`, `q`, `changed=versions`; `limit` (até 100) e `offset` |
| `GET /documents/:id` | Documento com `versions: [{ id, label, title, summary, publishedAt, detectedAt, fileUrl, fileStatus, fileError, analysisStatus, textLength }]`, da mais nova para a mais antiga |
| `GET /documents/:id/versions/:vid` | `{ text }`: texto completo da versão |
| `GET /documents/:id/versions/:vid/analysis` | Análise IA da versão, no mesmo formato do Resumo IA das Publicações (`{ status: "none" }` antes de pedir). `404` versão inexistente |
| `POST /documents/:id/versions/:vid/analysis` | Pede a análise (ou "Gerar de novo") com a IA escolhida em Integrações: `202` com `status: "pending"`. Só quando pedida; fica salva em `reforma_version_analyses` e a versão passa a `analysisStatus: "done"` (ou `"error"`). `400` IA não conectada |
| `GET /events` | Eventos ativos do calendário entre `from` e `to` (`aaaa-mm-dd`, até 13 meses); filtros `kind`, `importance` (lista separada por vírgula), `subject` (ids de assunto separados por vírgula, os mesmos do módulo Publicações), `officialOnly=true` (sem as datas que o próprio ato chama de previstas) |
| `GET /events/:id` | Um evento com `history: [{ changedAt, change: "criado" \| "atualizado" \| "substituido", versionId, before }]` |

**Evento:** `{ id, documentId, versionId, kind, date, title, quote, dateStatus: "confirmada" | "previsao" | "recorrente", dateNote, legalStatus, importance: "critico" | "alto" | "medio" | "informativo", importanceReason, dateReason, subjects, origin: "regra" | "ia" | "manual" | "recorrente", status, createdAt, updatedAt, document: { title, kind, sourceId, url, versionLabel, summary }, alsoIn: [{ eventId, documentId, title, sourceId, url }] }`. `summary`: a ementa do ato (o que a legislação ou a alteração faz), quando há. `subjects`: assuntos do evento, pelas mesmas palavras-chave do módulo Publicações, pelo assunto da própria fonte (ex.: Protocolos ICMS → ICMS) e pela publicação de origem; IBS/CBS e Imposto Seletivo contam também como `reforma-tributaria`. `importanceReason` e `dateReason` explicam, em uma frase, por que o evento recebeu aquela importância e aquele status de data. Linhas de tabela viram um evento cada, com o assunto da linha no `title` e a linha inteira em `quote`. O mesmo ato vindo de duas fontes (ou o mesmo trecho no mesmo dia) aparece uma vez, com as demais em `alsoIn`. `kind`: `obrigatoriedade` (inclui a entrada em produção de uma Nota Técnica), `prazo` (inclui prazos de opção), `vigencia` (início de vigência de um ato) e `alteracao` (vigência de um ato que altera outro). Toda data vem com `quote`, o trecho literal do ato oficial. Notícias, comunicados e projetos de lei não geram datas; datas de publicação e de ambiente de homologação não entram. Atos individuais de unidades regionais da Receita também não. Uma nova versão do documento refaz seus eventos: os que deixam de aparecer ficam `substituido` (com histórico), nunca apagados. Prazos recorrentes da legislação (22 regras: SIMEI, DASN-SIMEI, DEFIS, ECD, ECF, DAS, DCTFWeb, EFD-Reinf, eSocial, FGTS, contribuições previdenciárias, IRRF, PIS/Cofins, IPI, EFD-Contribuições, DME, IRPJ/CSLL por estimativa, trimestrais e ajuste anual, e-Financeira, DeSTDA e GIA-ST) entram calculados para o período pedido, com `dateStatus` e `origin` `"recorrente"`, `id` `rec-<regra>-<data>`, `documentId` vazio e, em `quote` e `document.url`, o trecho e o endereço da fonte oficial da regra; dias úteis consideram fins de semana, feriados nacionais e a segunda e a terça de Carnaval. Com `by=publicacao`, a rota lista os eventos dos atos **publicados** no período (qualquer que seja a data do evento), com `publishedAt`, sem os recorrentes: as mudanças da semana. Quando um ato publicado depois da data em que a regra foi conferida cita a obrigação e fala em mudar o prazo (prorroga, altera, antecipa, extingue...), as ocorrências levam `review: { since, acts: [{ documentId, title, url, date }] }`; nas demais, `review` é `null`. `/status` traz também `events: { total, upcoming, recurringUpcoming, pendingExtraction }` (os recorrentes contam nos próximos 12 meses), `recurringReviews: [{ ruleId, title, since, acts }]` (as regras a revisar), `eventKinds` e `subjects: [{ id, name }]`.

**Documento:** `{ id, sourceId, externalId, kind, title, url, publishedAt, sourceStatus, versionCount, firstSeenAt, updatedAt, lastCheckedAt, currentVersion: { id, label, summary, fileStatus, analysisStatus, hasText } }`. `kind`: `nota-tecnica`, `resolucao`, `protocolo`, `norma`, `proposta`, `comunicado`, `aviso`, `noticia`, `pagina`. `fileStatus`: `none`, `pending`, `ok`, `error`, `skipped` (publicado antes de 2025, não baixado).

**Versões:** cada mudança no que a fonte mostra (título, resumo, rótulo de versão, arquivo, texto da página) é uma nova versão; as anteriores nunca são alteradas. O texto lido depois (página do item, PDF) completa a versão sem criar outra.

## 8. Clientes: `/api/clients`

| Rota | Resposta |
|---|---|
| `GET /api/clients` | `200 [cliente, ...]` em ordem alfabética |
| `POST /api/clients` | `201 cliente`; `400 { "error" }` para dados inválidos; `409 { "error": "Já existe um cliente com este CPF/CNPJ" }` |
| `PUT /api/clients/:id` | `200 cliente`; mesmos `400` e `409`; `404 { "error": "Cliente não encontrado" }` |
| `DELETE /api/clients/:id` | `200 { "success": true, "id" }`; `404 { "error": "Cliente não encontrado" }`; `409 { "error" }` quando o cliente tem recebimentos (o histórico financeiro não é apagado). Apaga também o controle de DAS do cliente |
| `GET /api/clients/receipts?from=AAAA-MM-DD&to=AAAA-MM-DD&clientId=` | `200 { items: [recebimento, ...], balances: [saldo, ...] }`: lançamentos do filtro, do mais recente ao mais antigo; os saldos são sempre de todo o histórico. `400` para data ou cliente inválidos |
| `POST /api/clients/receipts` | `201 recebimento`; `400 { "error" }` com o motivo |
| `PUT /api/clients/receipts/:id` | `200 recebimento`; `400`; `404 { "error": "Lançamento não encontrado" }` |
| `DELETE /api/clients/receipts/:id` | `200 { "success": true, "id" }`; `404` |
| `GET /api/clients/das?period=AAAA-MM` | `200 { period, dueDate, dueNote, items: [guia, ...] }`: clientes MEI ativos e qualquer cliente com guia na competência, em ordem alfabética; `400 { "error": "Competência inválida (use AAAA-MM)" }` |
| `PUT /api/clients/das/:clientId/:AAAA-MM` | Corpo `{ "status": "pendente" \| "gerada" \| "paga" }` → `200 { clientId, period, ...campos da guia }`; `400` para situação ou competência inválida; `404` para cliente inexistente. Voltar para `pendente` apaga o PDF guardado |
| `POST /api/clients/das/:clientId/:AAAA-MM/pdf` | Corpo `{ "content": "<PDF em base64>" }` (PDF de até 1 MB) → `200 { clientId, period, ...campos da guia }`: confere o CNPJ e a competência, lê a guia, guarda o PDF e marca como `gerada` (uma guia `paga` continua paga); `400 { "error" }` com o motivo (não é PDF, outro CNPJ, outra competência...); `404` para cliente inexistente; `413` acima do limite |
| `GET /api/clients/das/:clientId/:AAAA-MM/pdf` | `200` com o PDF (`application/pdf`, para baixar); `404 { "error": "PDF do DAS não encontrado" }` |

**Cliente:** `{ id, document, kind, name, tradeName, regime, status, state, city, stateRegistration, municipalRegistration, contactName, email, phone, monthlyFee, startDate, notes, createdAt, updatedAt }`. `document` é o CPF ou CNPJ sem pontuação (o CNPJ pode ser alfanumérico) e precisa ter dígitos verificadores válidos; `kind` é `pf` (CPF) ou `pj` (CNPJ). `regime`: `simples`, `mei`, `presumido`, `real`, `imune_isenta`, `pessoa_fisica` (obrigatório para CPF e proibido para CNPJ). `status`: `ativo`, `inativo`. `state`: sigla da UF. `monthlyFee`: em reais, até 2 casas. `startDate`: `AAAA-MM-DD`. No banco: `clients_clients`, com o honorário em centavos.

**Guia (DAS):** `{ clientId, name, tradeName, document, regime, clientStatus, status, generatedAt, paidAt, barcodeLine, amount, dueDate, documentNumber, hasPdf }`. Os campos `barcodeLine` (linha digitável, 48 dígitos, com os dígitos verificadores conferidos pelo padrão FEBRABAN de arrecadação), `amount` (em reais), `dueDate` (pagar até, `AAAA-MM-DD`) e `documentNumber` são lidos do texto do PDF enviado e ficam `null` sem PDF ou quando não puderam ser lidos. Sem registro, a guia está `pendente`; `gerada` guarda a data em que foi marcada; `paga` guarda também a data do pagamento (voltar para `gerada` limpa essa data). `dueDate` é o dia 20 do mês seguinte à competência, adiado para o dia útil seguinte (`dueNote` explica quando houve adiamento). No banco: `clients_das_guides(client_id, period, status, generated_at, paid_at, barcode_line, amount_cents, due_date, document_number, updated_at, updated_by)` e `clients_das_files(client_id, period, file_name, content, sha256, uploaded_at)`, com o PDF dentro do banco (entra no backup diário) e apagado junto com a guia.

**Recebimento:** `{ id, clientId, clientName, receivedOn, serviceTypeId, serviceName, serviceCode, description, period, charged, received, difference, method, notes, createdAt, updatedAt }`. `serviceTypeId` é um tipo de trabalho ativo (ao editar, o tipo que o lançamento já tem vale mesmo se foi desativado depois); o tipo com `code` `outro` exige `description`. `method`: `pix`, `transferencia`, `boleto`, `dinheiro`, `cartao`, `outro` ou `null`. `period`: competência `AAAA-MM` ou `null`. `charged` e `received` em reais, até 2 casas, não negativos e não ambos zero; `difference = received - charged`. **Saldo:** `{ clientId, name, charged, received, balance }`, com `balance` = total recebido − total cobrado (positivo é crédito, negativo é em aberto). No banco: `clients_receipts(id, client_id, received_on, service_type_id, description, period, charged_cents, received_cents, method, notes, created_at, updated_at, updated_by)`, com `client_id` e `service_type_id` em `ON DELETE RESTRICT`.

**Tipo de trabalho:** `{ id, name, code, active, position, uses }`. A lista é gerenciada na tela e começa com 12 tipos criados pela migration (`code`: `honorario_mensal`, `guias`, `nota_fiscal`, `irpf`, `dasn_simei`, `abertura`, `alteracao`, `baixa`, `regularizacao`, `folha`, `consultoria`, `outro`); os criados depois têm `code` `null`. `uses` é o número de recebimentos com o tipo. Rotas: `GET /api/clients/service-types` (todos, na ordem de exibição); `POST` com `{ name }` → `201` (nome de até 80 caracteres, sem repetir ignorando maiúsculas; o novo vai para o fim); `PUT /:id` com `{ name?, active? }` → `200`; `DELETE /:id` → `200`, ou `409` quando o tipo já foi usado (aí ele só pode ser desativado). No banco: `clients_service_types(id, name, code, active, position, created_at, updated_at)`.

## 9. Fora do contrato

- **Arquivos da tela:** o build do React é servido pelo Nginx em produção (`deploy/nginx.conf`) e pelo `run.py` em desenvolvimento.
- **Detalhes internos:** coletores, classificador, agendamento, backup e o esquema do banco têm testes próprios em pytest (`backend/tests/`). As regras do frontend têm testes em Vitest (`frontend/src/**/*.test.ts`).
