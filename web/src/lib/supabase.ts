import { createClient } from '@supabase/supabase-js';

// These are public client identifiers. All access is enforced by Auth and RLS.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://hywyhtjfivyyhpajdkpv.supabase.co';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_0yOasew_Ux1D9BkkvIQOoA_aqpWLUMo';
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type Profile = { id: string; name: 'Admin' | 'Músico'; role: 'ADMIN' | 'MIEMBRO' };
export type Score = {
  id: string; titulo: string; compositor: string | null; arreglista: string | null;
  instrumento: string; instrumentos: string[]; tonalidad: string | null; compas: string | null;
  numeroHimno: string | null; tempo: string | null; dificultad: string;
  descripcion: string | null; paginas: number | null; archivo: string;
  archivoOriginal: string; tamanio: number; uploadedById: string;
  createdAt: string; updatedAt: string;
};
export type Quota = {usedBytes: number; reservedBytes: number; limitBytes: number};

export async function libraryRequest(body?: FormData | object, method = 'POST') {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Vuelve a iniciar sesión.');
  const headers: Record<string,string> = {Authorization: `Bearer ${session.access_token}`, apikey: SUPABASE_KEY};
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${SUPABASE_URL}/functions/v1/library`, {
    method, headers, body: body ? (isForm ? body as FormData : JSON.stringify(body)) : undefined,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'No se pudo completar la operación.');
  return result;
}

export function usernameEmail(username: string) {
  const normalized = username.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (normalized === 'admin') return 'admin@music-app.local';
  if (normalized === 'musico') return 'musico@music-app.local';
  return null;
}
