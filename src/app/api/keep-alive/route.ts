import type { NextRequest } from "next/server";
import { isAuthorizedCron } from "@/lib/cron";
import { createAdminClient } from "@/lib/supabase/admin";

// Supabase の無料プランは、1週間 DB への問い合わせがないと一時停止する
// Vercel の定期実行から1日1回呼ばれて、select を1回だけ実行する
export async function GET(request: NextRequest) {
    // 合言葉がちがえば何もしない（だれでも呼べる URL なので）
    if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET)) {
        return new Response("Unauthorized", { status: 401 });
    }

    // 実際に DB へ問い合わせる。中身は使わないので、1行だけ・id だけ
    const admin = createAdminClient();
    const { error } = await admin.from("subscriptions").select("id").limit(1);

    if (error) {
        console.error("Supabase への定期アクセスに失敗しました:", error.message);
        return new Response("Supabase に接続できませんでした", { status: 500 });
    }

    return new Response("ok", { status: 200 });
}