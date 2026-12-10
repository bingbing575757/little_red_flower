import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 没配置环境变量时为 null，界面会给出提示而不是崩溃
export const supabase = url && key ? createClient(url, key) : null;
