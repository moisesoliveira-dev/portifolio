# Portfólio

Site de portfólio com painel de administração e um assistente de IA que responde sobre você e os seus sistemas.

## Estrutura (monorepo com npm workspaces)

```
apps/
  web/        Next.js 16 + Motion + Lenis      site e painel (/admin)
  api/        NestJS 11 + Prisma + LangGraph   API, uploads e chat
packages/
  shared/     tipos usados pelos dois lados (contrato da API)
docker-compose.yml       db + api + web
docker-compose.dev.yml   expõe o Postgres para desenvolvimento local
```

Só o `web` fica exposto. O navegador fala com o Next, que repassa `/api` e `/uploads` para a API na rede interna.

## Rodar com Docker

1. Copie `.env.example` para `.env` e preencha (se o `.env` já existe, pule este passo).
2. Suba tudo:

```bash
npm run up      # ou: docker compose up -d --build
```

| Endereço | O que é |
|---|---|
| http://localhost:3200 | site |
| http://localhost:3200/admin | painel (login = `ADMIN_EMAIL` e `ADMIN_PASSWORD` do `.env`) |

A porta é definida por `WEB_PORT`. `npm run logs` mostra os logs e `npm run down` desliga (os dados ficam nos volumes; `docker compose down -v` apaga tudo).

## Desenvolvimento local

```bash
npm install
npm run dev:db        # Postgres em localhost:5435
npm run db:migrate
npm run dev           # API em :4000 e site em http://localhost:3201
```

Outros comandos: `npm run typecheck` e `npm run build`.

## Primeiros passos no painel

1. **Perfil**: nome, cargo, textos, foto, habilidades, links e experiências. O conteúdo inicial é só um exemplo.
2. **Sistemas**: apague os quatro itens marcados como "(exemplo)" e cadastre os seus. Sem imagem de capa, o site gera um pôster com a cor do projeto. Apenas itens **Publicados** aparecem no site e no chat; os de **Destaque** entram na pilha de cards.
3. **Assistente do chat** (no fim da aba Perfil): contexto extra, como formato de trabalho ou perguntas frequentes. O chat pode repetir esse texto a qualquer visitante, então não coloque nada sigiloso.
4. **Mensagens**: o que chegar pelo formulário de contato aparece aqui. Não há aviso por e-mail.

Os exemplos são criados só na primeira inicialização; depois de apagados, não voltam. Para começar sem nenhum, use `SEED_DEMO=false` antes da primeira subida.

## Chat com IA

Coloque sua chave em `ANTHROPIC_API_KEY` no `.env` e rode `docker compose up -d`. Sem chave, o site funciona e o chat avisa que não foi configurado.

O agente (`apps/api/src/chat/agent.ts`) é um grafo LangGraph com três ferramentas somente de leitura: listar sistemas, detalhar um sistema e ver o perfil. Ele lê o banco a cada pergunta, então o que você edita no painel passa a valer na hora.

**Custo.** Cada pergunta é paga e o chat é público.

- O modelo padrão é o `claude-opus-5-5` (US$ 4 por milhão de tokens de entrada e US$ 20 de saída). Alternativas mais baratas: `claude-sonnet-5-5` (US$ 2 / 10) ou `claude-haiku-5-5` (US$ 0,10 / 0,50 em prompts de até 100 mil tokens), via `ANTHROPIC_MODEL`. São valores de referência de novembro de 2026; confira a tabela atual da Anthropic.
- Uma pergunta que consulta ferramentas gera pelo menos duas chamadas ao modelo.
- Há limite de 8 perguntas por minuto por IP e um teto diário global (`CHAT_DAILY_LIMIT`). O teto diário fica em memória e zera se a API reiniciar, por isso configure também um limite de gasto no console da Anthropic.

## Onde mexer no visual

| O quê | Arquivo |
|---|---|
| Cores e fontes | `apps/web/src/app/globals.css` (`:root`) e `apps/web/src/app/layout.tsx` |
| Cortina de entrada | `apps/web/src/components/motion/Preloader.tsx` |
| Transição entre páginas | `apps/web/src/app/(site)/template.tsx` |
| Cursor, botões magnéticos, textos e faixas | `apps/web/src/components/motion/` |
| Seções da home | `apps/web/src/components/home/` |

A cortina de entrada aparece uma vez por aba. Quem ativa "reduzir movimento" no sistema operacional recebe uma versão mais calma.

## Publicar em produção

- Coloque um proxy com HTTPS (Caddy, Nginx, Traefik) na frente da porta do `web`.
- No `.env`: `COOKIE_SECURE=true` e `TRUST_PROXY=2`. Com esse ajuste, o limite por IP enxerga o visitante, e não o proxy.
- O proxy não pode guardar em buffer as respostas de `/api/chat`, senão o texto chega todo de uma vez.
- Troque a senha do painel por uma sua. Para mudar, edite o `.env` e rode `docker compose up -d`. Sessões já abertas valem por até 12 horas; trocar o `JWT_SECRET` derruba todas.
- A senha do Postgres só é aplicada quando o volume é criado.
- Faça backup dos volumes `pgdata` (banco) e `uploads` (imagens).
