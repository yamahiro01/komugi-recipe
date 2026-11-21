"use server";

import { createClient } from "@/lib/supabase/server";

export type SignupState = {
    error?: string;
    done?: boolean;
};

export async function signup(
    _prevState: SignupState,
    formData: FormData,
): Promise<SignupState> {
    const displayName = String(formData.get("display_name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    // 画面の required は書きかえられるので、サーバーでも必ず確かめる
    if (!displayName || !email || !password) {
        return { error: "すべての項目を入力してください。" };
    }
    if (password.length < 8) {
        return { error: "パスワードは8文字以上にしてください。" };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            // トリガーの raw_user_meta_data ->> 'display_name' に届く
            data: { display_name: displayName },
        },
    });

    if (error) {
        // 詳しい理由はサーバーのログにだけ出す
        console.error("signup error:", error.message);
        return { error: "登録できませんでした。時間をおいてもう一度お試しください。" };
    }

    return { done: true };
}