import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "リンクが無効です",
};

export default function AuthErrorPage() {
    return (
        <main>
            <h1>リンクが無効です</h1>
            <p>リンクの有効期限が切れているか、すでに使われています。お手数ですが、もう一度お試しください。</p>
            <Link href="/signup">会員登録へ戻る</Link>
        </main>
    );
}