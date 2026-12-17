import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lyjrnurtbtsvlyhhzwvm.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_P1jiTCgRxGoSLQ7L7EvLQQ_APcADC-H';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
