"use client";

import { useEffect } from "react";
import Link from "next/link";
import notice from "@/styles/notice.module.css";

export default function ErrorPage({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    useEffect(() => {
        // 何が起きたかを、開発者ツールのコンソールに残す
        console.error(error);
    }, [error])

    return (
        <main className="page">
            <div className={`container ${notice.card}`}>
                <h1 className={notice.title}>ページを読み込めませんでした</h1>
                <p className={notice.text}>
                    通信がうまくいかなかったようです。少し時間をおいてから、もう一度お試しください。
                </p>
                <div className={notice.actions}>
                    <button type="button" className="btn" onClick={() => retry()}>
                        もう一度読み込む
                    </button>
                    <Link href="/" className="btn btn-sub">
                        トップへ戻る
                    </Link>
                </div>
            </div>
        </main>
    );
}