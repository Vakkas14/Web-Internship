import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { HttpError } from '../middleware/errorMiddleware.js';

dotenv.config({ path: new URL('../.env', import.meta.url) });

const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: publishableKey, SUPABASE_SECRET_KEY: secretKey } = process.env;

export const configured = Boolean(url && publishableKey);
export const mediaBucket = 'storefront-media';

export function db(token) {
  if (!configured) throw new HttpError(503, 'Connect Supabase to use this feature');
  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: token ? { headers: { Authorization: 'Bearer ' + token } } : undefined,
  });
}

export function adminDb() {
  if (!url || !secretKey) throw new HttpError(503, 'Server-side Supabase credentials are required');
  return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function updateOwnAuth(token, attributes) {
  const response = await fetch(new URL('/auth/v1/user', url), {
    method: 'PUT',
    headers: { apikey: publishableKey, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(attributes),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new HttpError(response.status >= 500 ? 502 : response.status, body.msg || body.message || 'Could not update account');
  }
  return response.json();
}
