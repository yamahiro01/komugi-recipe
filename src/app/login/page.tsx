import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/app/login/LoginForm";

export const metadata: Metadata = {
    title: "ログイン",
};

export default function LoginPage() {
    return (
        <main>
            <h1>ログイン</h1>
            <LoginForm />
            <p>
                <Link href="/reset-password">パスワードを忘れた方</Link>
            </p>
            <p>
                はじめての方は <Link href="/signup">会員登録</Link>
            </p>
        </main>
    );
}