import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://taxlmydutjiftpwxylna.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_YUer-5rCeVxVzDyXi6cz7g_2Htx8bLS';

export const supabase = createClient(supabaseUrl, supabaseKey);
