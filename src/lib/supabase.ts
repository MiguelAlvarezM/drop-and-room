import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lyjrnurtbtsvlyhhzwvm.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'TU_LLAVE_AQUI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
