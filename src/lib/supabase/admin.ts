import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

// 管理者用（secret key）。RLS を通らずに読み書きできるので、使う場所を最小限にする
// ログインしている人の情報（cookie）は使わない
export function createAdminClient() {
    return createClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SECRET_KEY!,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
            },
        },
    );
}