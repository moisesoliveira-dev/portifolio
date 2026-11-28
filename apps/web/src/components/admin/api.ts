export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers: options.body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: isForm ? (options.body as FormData) : options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login') window.location.assign('/admin/login');
    const message = Array.isArray(data?.message) ? data.message.join(' · ') : data?.message;
    throw new ApiError(message ?? `Erro ${response.status}`, response.status);
  }
  return data as T;
}

export async function uploadImage(file: File) {
  const form = new FormData();
  form.append('file', file);
  const { url } = await api<{ url: string }>('/admin/uploads', { method: 'POST', body: form });
  return url;
}

export const errorMessage = (error: unknown) => (error instanceof Error ? error.message : 'Algo deu errado.');
