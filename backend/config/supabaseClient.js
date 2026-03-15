import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY?.trim();

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set in .env');
}

if (SUPABASE_ANON_KEY.length < 200) {
  throw new Error('SUPABASE_ANON_KEY appears truncated or malformed. Copy/paste the full anon key from Supabase settings (no newlines).');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
