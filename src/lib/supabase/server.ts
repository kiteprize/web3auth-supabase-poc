import { createClient } from '@supabase/supabase-js';
import { getServerSession } from '@/lib/auth/server';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Server-side Supabase client with custom user ID header for RLS
export const createServerSupabaseClient = async () => {
  const session = await getServerSession();
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: session.isAuthenticated ? {
        'x-user-id': session.user.sub
      } : {}
    },
    auth: {
      persistSession: false,
    }
  });
};

// Authenticated server actions helper
export const withAuth = <T extends unknown[], R>(
  action: (supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>, userId: string, ...args: T) => Promise<R>
) => {
  return async (...args: T): Promise<R> => {
    const session = await getServerSession();
    
    if (!session.isAuthenticated || !session.user.sub) {
      throw new Error('Unauthorized: User not authenticated');
    }

    const supabase = await createServerSupabaseClient();
    return action(supabase, session.user.sub, ...args);
  };
};