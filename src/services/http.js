// Timeout também vale para as requisições HTTPS realizadas pelo SDK do Supabase.
export function createTimeoutFetch(fetcher, timeoutMs = 20000, origin) {
  return async (url, options = {}) => {
    const target = new URL(typeof url === 'string' ? url : url.url ?? url.href);
    if (target.protocol !== 'https:' || target.username || target.password || (origin && target.origin !== origin))
      throw new Error('Destino da requisição não permitido.');
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (options.signal?.aborted) abort();
    options.signal?.addEventListener('abort', abort);
    const timer = setTimeout(abort, timeoutMs);
    try { return await fetcher(url, { ...options, redirect: 'error', signal: controller.signal }); }
    finally { clearTimeout(timer); options.signal?.removeEventListener('abort', abort); }
  };
}
