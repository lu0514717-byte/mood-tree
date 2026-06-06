import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// 创建一个模拟的 supabase 客户端，防止配置缺失时报错
const createMockClient = () => {
  return {
    from: () => ({
      select: () => ({
        order: () => ({
          data: null,
          error: { message: 'Supabase not configured' }
        })
      }),
      insert: () => ({
        data: null,
        error: { message: 'Supabase not configured' }
      }),
      delete: () => ({
        eq: () => ({
          data: null,
          error: { message: 'Supabase not configured' }
        })
      })
    }),
    channel: () => ({
      on: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }),
      subscribe: () => ({ unsubscribe: () => {} })
    })
  }
}

// 如果配置了就用真实的，否则用模拟的
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient() as any
