import Link from "next/link";
import notice from "@/styles/notice.module.css";

export default function NotFound() {
    return (
        <main className="page">
            <div className={`container ${notice.card}`}>
                <h1 className={notice.title}>ページが見つかりません</h1>
                <p className={notice.text}>
                    お探しのページは、移動したか削除された可能性があります。
                </p>
                <div className={notice.actions}>
                    <Link href="/articles" className="btn">
                        レシピ一覧へ
                    </Link>
                </div>
            </div>
        </main>
    );
}