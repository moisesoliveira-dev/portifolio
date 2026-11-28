import { PrismaClient } from '@prisma/client';
import { config } from './config';

const demoProjects = [
  {
    slug: 'exemplo-gestao-de-estoque',
    title: 'Estoque Vivo (exemplo)',
    summary: 'Controle de estoque com leitura de código de barras e alerta de reposição.',
    category: 'ERP',
    stack: ['Next.js', 'NestJS', 'PostgreSQL'],
    color: '#ff4d12',
    featured: true,
    role: 'Full stack',
    year: 2026,
  },
  {
    slug: 'exemplo-agenda-online',
    title: 'Marca Hora (exemplo)',
    summary: 'Agendamento online com confirmação automática e painel por profissional.',
    category: 'SaaS',
    stack: ['React', 'Node.js', 'Docker'],
    color: '#1f3bff',
    featured: true,
    role: 'Full stack',
    year: 2025,
  },
  {
    slug: 'exemplo-painel-financeiro',
    title: 'Caixa Claro (exemplo)',
    summary: 'Painel financeiro com conciliação, categorias e relatórios mensais.',
    category: 'Dashboard',
    stack: ['TypeScript', 'PostgreSQL'],
    color: '#0f7a4a',
    featured: true,
    role: 'Backend',
    year: 2025,
  },
  {
    slug: 'exemplo-atendimento',
    title: 'Fila Zero (exemplo)',
    summary: 'Central de chamados com triagem, prazos e histórico por cliente.',
    category: 'Sistema web',
    stack: ['NestJS', 'Redis'],
    color: '#8a1c1c',
    featured: false,
    role: 'Backend',
    year: 2024,
  },
];

/** Roda só na primeira inicialização: apagar os exemplos no painel não os traz de volta. */
export async function seedIfEmpty(prisma: PrismaClient) {
  if (await prisma.profile.findUnique({ where: { id: 1 } })) return;

  await prisma.profile.create({
    data: {
      id: 1,
      name: 'Seu Nome',
      role: 'Desenvolvedor de sistemas',
      headline: 'Construo sistemas que aguentam o uso de verdade.',
      shortBio: 'Do banco de dados à tela: sistemas web completos, publicados e mantidos.',
      about:
        'Este texto é um ponto de partida. Entre no painel em /admin e conte quem você é, que tipo de problema gosta de resolver e como costuma trabalhar. O assistente do site também usa este conteúdo para responder aos visitantes.',
      location: 'Brasil',
      availability: 'Disponível para novos projetos',
      email: '',
      skills: ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'Docker', 'LangGraph'],
      links: [{ label: 'GitHub', url: 'https://github.com/' }],
      experiences: [
        {
          period: '2024 — hoje',
          title: 'Cargo de exemplo',
          company: 'Empresa de exemplo',
          description: 'Troque pelo painel: descreva o que você construiu e o resultado.',
        },
      ],
    },
  });

  if (!config.seedDemo) return;
  await prisma.project.createMany({
    data: demoProjects.map((project, position) => ({
      ...project,
      position,
      published: true,
      gallery: [],
      description:
        'Projeto de demonstração, criado para você ver o layout preenchido.\n\nEdite ou apague no painel e cadastre os seus sistemas: o problema que existia, o que você construiu e o que mudou depois.',
    })),
  });
}
