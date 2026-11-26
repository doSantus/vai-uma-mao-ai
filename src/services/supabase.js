import 'react-native-url-polyfill/auto';
import './pkceCrypto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';
import { createTimeoutFetch } from './http';

import { backendConfig } from './backendConfig';
import { createSessionStorage } from './sessionStorage';

const config = backendConfig(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
export const isConfigured = Boolean(config);
export const backendOrigin = config?.origin;
export const supabase = config ? createClient(config.origin, config.key, {
  auth: {
    storageKey: config.storageKey, storage: createSessionStorage(AsyncStorage, config.storageKey),
    autoRefreshToken: true, persistSession: true, detectSessionInUrl: false,
    flowType: 'pkce', lock: processLock,
  },
  global: { fetch: createTimeoutFetch(fetch, 20000, config.origin) },
}) : null;
