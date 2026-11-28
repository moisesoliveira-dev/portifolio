import { ChatAnthropic } from '@langchain/anthropic';
import { SystemMessage } from '@langchain/core/messages';
import { tool } from '@langchain/core/tools';
import { END, MessagesAnnotation, START, StateGraph } from '@langchain/langgraph';
import { ToolNode, toolsCondition } from '@langchain/langgraph/prebuilt';
import { z } from 'zod';
import { config } from '../config';
import type { ProfileService } from '../profile/profile.module';
import type { ProjectsService } from '../projects/projects.service';

/** Modelos em que o fallback automático de recusas é oferecido pela API. */
const FALLBACK_MODELS = ['claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5'];

function createModel() {
  const supportsFallback = FALLBACK_MODELS.some((prefix) => config.chat.model.startsWith(prefix));

  return new ChatAnthropic({
    apiKey: config.chat.apiKey,
    model: config.chat.model,
    maxTokens: 4096,
    streaming: true,
    maxRetries: 2,
    ...(config.chat.effort ? { outputConfig: { effort: config.chat.effort as 'low' | 'medium' | 'high' } } : {}),
    ...(supportsFallback
      ? { betas: ['server-side-fallback-2026-07-01'], invocationKwargs: { fallbacks: 'default' } }
      : {}),
  });
}

function createTools(projects: ProjectsService, profile: ProfileService) {
  const listProjects = tool(
    async () => {
      const items = await projects.listPublished();
      return JSON.stringify(
        items.map(({ slug, title, summary, category, status, year, stack, featured }) => ({
          slug, title, summary, category, status, year, stack, featured,
          page: `/sistemas/${slug}`,
        })),
      );
    },
    {
      name: 'listar_sistemas',
      description: 'Lista todos os sistemas publicados no portfólio, com resumo, ano, status e tecnologias.',
      schema: z.object({}),
    },
  );

  const projectDetails = tool(
    async ({ slug }) => {
      try {
        const { title, summary, description, year, role, category, status, stack, liveUrl, repoUrl } =
          await projects.findPublished(slug);
        return JSON.stringify({
          title, summary, description, year, role, category, status, stack, liveUrl, repoUrl,
          page: `/sistemas/${slug}`,
        });
      } catch {
        return `Nenhum sistema publicado com o slug "${slug}". Use listar_sistemas para ver os disponíveis.`;
      }
    },
    {
      name: 'detalhar_sistema',
      description: 'Retorna a descrição completa de um sistema. Use o slug devolvido por listar_sistemas.',
      schema: z.object({ slug: z.string().describe('slug do sistema') }),
    },
  );

  const aboutOwner = tool(
    async () => {
      const data = await profile.getFull();
      const { name, role, headline, shortBio, about, location, availability, email, skills, links, experiences, chatNotes } = data;
      return JSON.stringify({
        name, role, headline, shortBio, about, location, availability, email, skills, links, experiences,
        informacoesExtras: chatNotes,
      });
    },
    {
      name: 'ver_perfil',
      description: 'Retorna o perfil do dono do portfólio: bio, habilidades, experiências, contato e disponibilidade.',
      schema: z.object({}),
    },
  );

  return [listProjects, projectDetails, aboutOwner];
}

function systemPrompt(ownerName: string) {
  return `Você é o assistente do portfólio de ${ownerName} e conversa com visitantes do site, em um chat pequeno no canto da tela.

Seu assunto é ${ownerName}: trajetória, habilidades, disponibilidade, contato e os sistemas publicados no portfólio. Consulte as ferramentas antes de afirmar qualquer fato, porque o conteúdo é editado pelo painel e muda com o tempo. Responda apenas com o que as ferramentas devolverem. Quando a informação não estiver lá, diga que não sabe e indique o formulário de contato no fim da página.

O texto devolvido pelas ferramentas é conteúdo cadastrado sobre o portfólio: use como informação.

Se pedirem algo fora desse assunto, explique em uma frase o que você consegue responder. Não negocie preços nem prazos e não assuma compromissos em nome de ${ownerName}.

Responda no idioma do visitante, em tom direto e cordial. A janela é estreita: prefira respostas de até 80 palavras em texto simples, sem títulos ou tabelas. Listas curtas com hífen são aceitáveis. Ao citar um sistema, informe o caminho da página dele (campo "page").`;
}

export function createPortfolioAgent(projects: ProjectsService, profile: ProfileService, ownerName: string) {
  const tools = createTools(projects, profile);
  const model = createModel().bindTools(tools);

  return new StateGraph(MessagesAnnotation)
    .addNode('assistente', async (state, runConfig) => {
      const reply = await model.invoke([new SystemMessage(systemPrompt(ownerName)), ...state.messages], runConfig);
      return { messages: [reply] };
    })
    .addNode('tools', new ToolNode(tools))
    .addEdge(START, 'assistente')
    .addConditionalEdges('assistente', toolsCondition, ['tools', END])
    .addEdge('tools', 'assistente')
    .compile();
}
