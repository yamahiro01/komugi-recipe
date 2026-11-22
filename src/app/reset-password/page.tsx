import type { Metadata } from "next";
import { ResetPasswordForm } from "@/app/reset-password/ResetPasswordForm";

export const metadata: Metadata = {
    title: "パスワードの再設定",
};

export default function ResetPasswordPage() {
    return (
        <main>
            <h1>パスワードの再設定</h1>
            <p>登録したメールアドレスを入力してください。</p>
            <ResetPasswordForm />
        </main>
    );
}