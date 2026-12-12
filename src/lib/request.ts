/** Makes the request and returns the error message, or null on success. */
export async function request(url: string, method: string, body?: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data.error ?? 'Algo deu errado';
  } catch {
    return 'Erro de conexão. Tente de novo.';
  }
}