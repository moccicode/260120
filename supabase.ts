
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zvphmbgpnnfmlfyhmcvg.supabase.co';
const supabaseKey = 'sb_publishable_g6KEOlUq27RAe10ubZzI0A_NrHmOaRH';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * SQL to execute in Supabase SQL Editor:
 * 
 * CREATE TABLE leaderboard (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   player_name TEXT NOT NULL,
 *   attempts INTEGER NOT NULL,
 *   duration_seconds INTEGER NOT NULL,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
 * );
 * 
 * -- Create indexes for performance
 * CREATE INDEX idx_leaderboard_score ON leaderboard (attempts ASC, duration_seconds ASC);
 * 
 * -- Enable RLS (Optional, for public access you can disable or set policy)
 * ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;
 * CREATE POLICY "Public access" ON leaderboard FOR ALL USING (true) WITH CHECK (true);
 */
