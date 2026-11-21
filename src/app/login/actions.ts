"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
    error?: string;
};

export async function login(
    _prevState: LoginState,
    formData: FormData,
): Promise<LoginState> {
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
        return { error: "メールアドレスとパスワードを入力してください。" };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        console.error("login error:", error.message);
        return { error: "メールアドレスかパスワードが違います。" };
    }

    // ヘッダーなど、ログイン状態で表示が変わる部分を作り直す
    revalidatePath("/", "layout");
    redirect("/");
}