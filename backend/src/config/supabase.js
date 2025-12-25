import { createClient } from '@supabase/supabase-js';
import { config } from './index.js';

// Check if Supabase is properly configured
const isSupabaseConfigured = config.supabase.url && 
  config.supabase.url.startsWith('http') && 
  config.supabase.anonKey;

export const supabase = isSupabaseConfigured 
  ? createClient(config.supabase.url, config.supabase.anonKey)
  : null;

export const supabaseAdmin = isSupabaseConfigured && config.supabase.serviceKey
  ? createClient(config.supabase.url, config.supabase.serviceKey)
  : null;

export const isMockMode = !isSupabaseConfigured;

export default supabase;
