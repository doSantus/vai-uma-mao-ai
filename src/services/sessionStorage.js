// Cada instância acompanha a vida do cliente Supabase. Antes de devolver a
// sessão, descarte os dados gravados pelo SDK das versões anteriores.
export function createSessionStorage(legacyStorage, storageKey) {
  const values = new Map();
  let cleanup;
  async function removeLegacyKeys() {
    const keys = await legacyStorage.getAllKeys();
    const legacy = keys.filter(key => key === storageKey || key === storageKey + '-user' ||
      key === storageKey + '-code-verifier' || key === storageKey + '-flows-code-verifier' ||
      (key.startsWith(storageKey + '-flow-') && key.endsWith('-code-verifier')));
    if (legacy.length) await legacyStorage.multiRemove(legacy);
  }
  function clearLegacy() {
    if (!cleanup) {
      cleanup = removeLegacyKeys().catch(error => { cleanup = undefined; throw error; });
    }
    return cleanup;
  }
  return {
    async getItem(key) { await clearLegacy(); return values.get(key) ?? null; },
    async setItem(key, value) { await clearLegacy(); values.set(key, value); },
    async removeItem(key) { await clearLegacy(); values.delete(key); },
  };
}
