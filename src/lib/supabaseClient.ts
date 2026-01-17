import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fail-safe: Ensure URL is valid to prevent white-screen crash
const validUrl = (url: string) => url && (url.startsWith('https://') || url.startsWith('http://'));
const finalUrl = validUrl(supabaseUrl) ? supabaseUrl : 'https://placeholder.supabase.co';

export const supabase = createClient(finalUrl, supabaseAnonKey || 'placeholder');
