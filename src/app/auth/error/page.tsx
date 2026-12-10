import type { Metadata } from "next";
import Link from "next/link";
import notice from "@/styles/notice.module.css";

export const metadata: Metadata = {
    title: "リンクが無効です",
};

export default function AuthErrorPage() {
    return (
        <main className="page">
            <div className={`container ${notice.card}`}>
                <h1 className={notice.title}>リンクが無効です</h1>
                <p className={notice.text}>
                    リンクの有効期限が切れているか、すでに使われています。お手数ですが、もう一度お試しください。
                </p>
                <div className={notice.actions}>
                    <Link href="/signup" className="btn">
                        会員登録へ戻る
                    </Link>
                </div>
            </div>
        </main>
    );
}