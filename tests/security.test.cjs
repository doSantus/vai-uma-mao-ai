const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/loadSource.cjs');
const { backendConfig } = load('src/services/backendConfig.js');
const { createSessionStorage } = load('src/services/sessionStorage.js');
const { createTimeoutFetch } = load('src/services/http.js');
const { compile } = require('./helpers/compile.cjs');
const { userError, unwrap } = load('src/services/errors.js');
const { createOAuthCallback } = load('src/services/oauthCallback.js');

test('login Google abre só a autorização do backend e troca o código do retorno', async t => {
  const origin = 'https://exemplo.test';
  let authorizationUrl = 'https://externo.test/auth/v1/authorize';
  const calls = [];
  const auth = {
    signInWithOAuth: async () => ({ data: { url: authorizationUrl } }),
    exchangeCodeForSession: async code => { calls.push(code); return { data: {} }; },
  };
  const mocks = {
    './supabase': { backendOrigin: origin, supabase: { auth } },
    './errors': { userError, unwrap }, './oauthCallback': { createOAuthCallback },
    'expo-constants': { appOwnership: 'standalone' },
    'expo-web-browser': {
      maybeCompleteAuthSession() {},
      async openAuthSessionAsync(url, redirect) {
        calls.push(url);
        return { type: 'success', url: redirect + '?code=teste' };
      },
    },
  };
  const original = process.env.EXPO_PUBLIC_GOOGLE_AUTH_ENABLED;
  t.after(() => {
    if (original === undefined) delete process.env.EXPO_PUBLIC_GOOGLE_AUTH_ENABLED;
    else process.env.EXPO_PUBLIC_GOOGLE_AUTH_ENABLED = original;
  });
  process.env.EXPO_PUBLIC_GOOGLE_AUTH_ENABLED = 'true';
  const loaded = { exports: {} };
  compile('src/services/oauth.js')(loaded, loaded.exports, name => mocks[name]);
  await assert.rejects(loaded.exports.signInWithGoogle(), /inválido/);
  assert.deepEqual(calls, []);
  authorizationUrl = origin + '/auth/v1/authorize?provider=google';
  await loaded.exports.signInWithGoogle();
  assert.deepEqual(calls, [authorizationUrl, 'teste']);
});

test('configuração aceita somente origem HTTPS e chave pública', () => {
  const origin = 'https://exemplo.supabase.co';
  const key = 'sb_publishable_' + 'x'.repeat(24);
  assert.deepEqual(backendConfig(origin + '/', key), { origin, key, storageKey: 'sb-exemplo-auth-token' });
  for (const url of ['http://exemplo.test', origin + '/api', 'https://user@exemplo.test', 'https://exemplo.test:99999', 'https://seu-projeto.supabase.co']) {
    assert.equal(backendConfig(url, key), null);
  }
  assert.equal(backendConfig(origin, 'sb_secret_' + 'x'.repeat(24)), null);
});

test('transporte recusa destinos externos ou inseguros antes de enviar credenciais', async () => {
  const origin = 'https://exemplo.test';
  const calls = [];
  const send = createTimeoutFetch(async (url, options) => calls.push(options), 100, origin);
  for (const url of ['http://exemplo.test', 'https://externo.test', 'https://exemplo.test:8443', 'https://user@exemplo.test']) {
    await assert.rejects(send(url), /destino/i);
  }
  await send(origin + '/auth/v1/token');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].redirect, 'error');
});

test('sessão limpa chaves antigas, isola reinicializações e permite repetir uma limpeza interrompida', async () => {
  let attempts = 0;
  const legacy = ['auth', 'auth-code-verifier', 'auth-user', 'auth-flows-code-verifier', 'auth-flow-123-code-verifier'];
  const storage = { getAllKeys: async () => [...legacy, 'filters', 'another-auth-user'], async multiRemove(keys) {
    assert.deepEqual(keys, legacy);
    if (++attempts === 1) throw new Error('indisponível');
  } };
  const session = createSessionStorage(storage, 'auth');
  await assert.rejects(session.setItem('auth', 'teste'), /indisponível/);
  await session.setItem('auth', 'teste');
  assert.equal(await session.getItem('auth'), 'teste');
  assert.equal(await createSessionStorage(storage, 'auth').getItem('auth'), null);
  await session.removeItem('auth');
  assert.equal(await session.getItem('auth'), null);
  assert.equal(attempts, 3);
});
