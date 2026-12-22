import { createClient } from '@supabase/supabase-js'

// Both values are public by design. The publishable key only identifies the project;
// Row Level Security in the database decides what each signed-in user may see.
// Never put a secret or service key in this file.
export const supabase = createClient('https://rqelgegyurswekxhafks.supabase.co', 'sb_publishable_XzjHtmUPC7awik9g2_WC_w_uQZ3x4wX')
