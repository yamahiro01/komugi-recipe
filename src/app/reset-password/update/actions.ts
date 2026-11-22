"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UpdatePasswordState = {
    error?: string;
};

export async function updatePassword(
    _prevState: UpdatePasswordState,
    formData: FormData,
): Promise<UpdatePasswordState> {
    const password = String(formData.get("password") ?? "");
    const passwordConfirm = String(formData.get("password_confirm") ?? "");

    if (password.length < 8) {
        return { error: "パスワードは8文字以上にしてください。" };
    }
    if (password !== passwordConfirm) {
        return { error: "確認用のパスワードが一致しません。" };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
        console.error("update password error:", error.code, error.message);
        if (error.code === "same_password") {
            return { error: "今のパスワードとは違うものにしてください。" };
        }
        return {
            error: "変更できませんでした。もう一度、再設定メールからやり直してください。",
        };
    }

    revalidatePath("/", "layout");
    redirect("/");
}