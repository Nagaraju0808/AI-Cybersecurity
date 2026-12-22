import { createClient } from '@supabase/supabase-js'

// Both values are public by design. The publishable key only identifies the project;
// Row Level Security in the database decides what each signed-in user may see.
// Never put a secret or service key in this file.
export const supabase = createClient('https://qbwwiciyqstqzqdtxniy.supabase.co', 'sb_publishable_n5Gm1x9YXY51Ka6WlKw9Kg_i_ddwfh7')
