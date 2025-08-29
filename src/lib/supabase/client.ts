import { createClient } from '@supabase/supabase-js';
import { ClientJWT } from '@/lib/auth/jwt';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client-side Supabase client with custom user ID header for RLS
export const createSupabaseClient = () => {
  const token = ClientJWT.getToken();
  let userId = '';
  
  if (token) {
    try {
      const payload = ClientJWT.decodeToken(token);
      userId = payload?.sub || '';
    } catch (e) {
      console.error('Failed to decode token:', e);
    }
  }
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: userId ? {
        'x-user-id': userId
      } : {}
    },
    auth: {
      persistSession: false, // We handle session via JWT cookies
    }
  });
};

// Default client instance
export const supabase = createSupabaseClient();