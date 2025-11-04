import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 환경 변수가 없으면 null 반환, 있으면 클라이언트 생성
let supabaseInstance: SupabaseClient | null = null;

if (url && anon && url.trim() !== "" && anon.trim() !== "") {
  try {
    supabaseInstance = createClient(url, anon);
  } catch (error) {
    console.warn("[supabaseClient] Failed to initialize Supabase:", error);
    supabaseInstance = null;
  }
}

export const supabase = supabaseInstance;
