export async function fetchJsonWithTimeout<T>(
  url: string,
  options: RequestInit,
  timeoutMs = 20000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${text}`);
    }

    return text ? JSON.parse(text) as T : {} as T;
  } finally {
    clearTimeout(timer);
  }
}
