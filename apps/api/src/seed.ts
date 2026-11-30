import type { PrismaClient } from '@prisma/client';

const profile = {
  name: 'Moisés Oliveira',
  role: 'Desenvolvedor de sistemas',
  headline: 'Sistemas web completos, do banco de dados à tela.',
  shortBio: 'Desenvolvo aplicações com TypeScript, da API à interface.',
  about:
    'Sou Moisés Oliveira, desenvolvedor de sistemas. Neste portfólio você encontra o FinnAgent, um sistema de finanças pessoais com assistente de IA: o que ele faz e com quais tecnologias foi construído.',
  skills: ['TypeScript', 'Next.js', 'NestJS', 'React', 'PostgreSQL', 'Prisma', 'Redis', 'LangGraph', 'Docker'],
  links: [{ label: 'GitHub', url: 'https://github.com/moisesoliveira-dev' }],
  experiences: [],
};

const finnagent = {
  slug: 'finnagent',
  title: 'FinnAgent',
  summary: 'Controle de finanças pessoais com metas, agenda, relatórios, importação de extratos e assistente de IA.',
  description: [
    'O FinnAgent, que na interface se chama Prumo, é um sistema de controle de finanças pessoais. Ele reúne lançamentos organizados em grupos e sessões, metas, agenda, relatórios e um dashboard por dia, mês ou ano.',
    'Os extratos podem ser importados em OFX, CSV, foto ou PDF. As linhas lidas passam por uma conferência, em que o sistema sugere o lançamento correspondente e a pessoa confirma. Há também um assistente de IA que consulta, cria e edita lançamentos.',
    'O projeto é um monorepo: interface em Next.js, API em NestJS com Prisma e PostgreSQL, filas com Redis e BullMQ e um serviço separado de agentes com LangChain e LangGraph. Um app mobile em Ionic React com Capacitor compartilha os mesmos contratos.',
  ].join('\n\n'),
  year: 2026,
  role: 'Full stack',
  category: 'Finanças pessoais',
  status: 'Em desenvolvimento',
  stack: ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Redis', 'BullMQ', 'LangGraph', 'Ionic React', 'Capacitor'],
  color: '#1f3bff',
  featured: true,
  published: true,
  gallery: [],
};

/** Conteúdo inicial. Roda só enquanto não há perfil: o que for editado no painel não é sobrescrito. */
export async function seedIfEmpty(prisma: PrismaClient) {
  if (await prisma.profile.findUnique({ where: { id: 1 } })) return;

  await prisma.$transaction([
    prisma.project.upsert({ where: { slug: finnagent.slug }, update: {}, create: finnagent }),
    prisma.profile.create({ data: { id: 1, ...profile } }),
  ]);
}
