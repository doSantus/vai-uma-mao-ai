export function backendConfig(url, key) {
  if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(url) ||
      !/^sb_publishable_[a-zA-Z0-9_-]{16,}$/.test(key)) return null;
  try {
    const { origin, hostname } = new URL(url);
    if (hostname.includes('seu-projeto')) return null;
    return { origin, key, storageKey: 'sb-' + hostname.split('.')[0] + '-auth-token' };
  } catch { return null; }
}
