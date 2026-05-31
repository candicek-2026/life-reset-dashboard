import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://lnjqnmogdtcbfmiblugy.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuanFubW9nZHRjYmZtaWJsdWd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAyMTE0NTYsImV4cCI6MjA5NTc4NzQ1Nn0.OCFH-dcpuSmlzeXYkXnjn0DqFpBk9JzC1R5cPnODzR8";

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);