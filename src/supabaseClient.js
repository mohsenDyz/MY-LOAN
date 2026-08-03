import { createClient } from '@supabase/supabase-js';

// لینک کوتیشن لازم دارد
const SUPABASE_URL = 'https://jjebjwmsgknigarvwhfn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpqZWJqd21zZ2tuaWdhcnZ3aGZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3MzQ2ODUsImV4cCI6MjEwMTMxMDY4NX0.P1kgkNNlAG2KfZcdyUg8hdyyU-C-K-N0xgOb5MnNDWw';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);