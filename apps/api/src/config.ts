function required(name: string, minLength = 1): string {
  const value = process.env[name]?.trim();
  if (!value || value.length < minLength) {
    throw new Error(`Variável de ambiente ${name} ausente ou curta demais (mínimo ${minLength} caracteres). Veja .env.example.`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  adminEmail: required('ADMIN_EMAIL').toLowerCase(),
  adminPassword: required('ADMIN_PASSWORD', 10),
  jwtSecret: required('JWT_SECRET', 32),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  trustProxy: Number(process.env.TRUST_PROXY ?? 1),
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  seedDemo: process.env.SEED_DEMO !== 'false',
  chat: {
    apiKey: process.env.ANTHROPIC_API_KEY?.trim() || '',
    model: process.env.ANTHROPIC_MODEL?.trim() || 'claude-opus-5-5',
    effort: process.env.ANTHROPIC_EFFORT?.trim() ?? 'low',
    dailyLimit: Number(process.env.CHAT_DAILY_LIMIT ?? 300),
  },
};
