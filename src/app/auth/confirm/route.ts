import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") as EmailOtpType | null;

    if (tokenHash && type) {
        const supabase = await createClient();
        // メールのリンクが本物か確かめる。本物ならログイン状態になる
        const { error } = await supabase.auth.verifyOtp({
            type,
            token_hash: tokenHash,
        });
        if (!error) {
            // パスワード再設定のリンクなら、新しいパスワードの入力へ
            if (type === "recovery") {
                redirect("/reset-password/update");
            }
            // 会員登録の確認なら、マイページへ
            redirect("/mypage");
        }
    }

    // リンクが古い・もう使われた・書きかえられている
    redirect("/auth/error");
}