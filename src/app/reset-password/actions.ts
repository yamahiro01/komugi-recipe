"use server";

import { createClient } from "@/lib/supabase/server";

export type ResetPasswordState = {
    error?: string;
    done?: boolean;
};

export async function requestPasswordReset(
    _prevState: ResetPasswordState,
    formData: FormData,
): Promise<ResetPasswordState> {
    const email = String(formData.get("email") ?? "").trim();

    if (!email) {
        return { error: "メールアドレスを入力してください。" };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
        // 送りすぎの制限などは、ログにだけ出す
        console.error("reset password error:", error.message);
    }

    // 登録されていないメールでも、同じ表示にする
    return { done: true };
}