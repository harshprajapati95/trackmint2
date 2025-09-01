import { createClient } from '@supabase/supabase-js'

// Get environment variables with fallbacks for development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'placeholder-key'

// Log warning if using placeholder values
if (supabaseUrl === 'https://placeholder.supabase.co') {
  console.warn('⚠️  Using placeholder Supabase URL. Please set VITE_SUPABASE_URL in your .env file')
}

export const supabase = createClient(supabaseUrl, supabaseKey)
