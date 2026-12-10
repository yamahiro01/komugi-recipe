import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/date";
import { getArticleContent, getArticleSummary } from "@/lib/wp";
import { getMembership, canReadArticle, type Membership } from "@/lib/membership";
import { ArticleBadge } from "@/components/ArticleBadge";
import styles from "@/app/articles/[slug]/page.module.css";

export async function generateMetadata({
    params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
    const { slug } = await params;
    const article = await getArticleSummary(slug);
    if (!article) {
        return {};
    }
    return { title: article.title.rendered };
}

export default async function ArticlePage({
    params,
}: PageProps<"/articles/[slug]">) {
    const { slug } = await params;
    const article = await getArticleSummary(slug);
    if (!article) {
        notFound();
    }

    const isMembersOnly = article.status === "private";

    // 会員限定の記事のときだけ、会員かどうかを調べる
    const membership = isMembersOnly ? await getMembership() : null;
    const canRead = canReadArticle(isMembersOnly, membership);

    // 読める人のときだけ本文を取りに行く
    const content = canRead ? await getArticleContent(article.id) : null;

    return (
        <main className="page">
            <div className={`container ${styles.inner}`}>
                <article>
                    <header className={styles.header}>
                        <ArticleBadge isMembersOnly={isMembersOnly} />
                        <h1
                            className={styles.title}
                            dangerouslySetInnerHTML={{ __html: article.title.rendered }}
                        />
                        <time className={styles.date} dateTime={article.date}>
                            {formatDate(article.date)}
                        </time>
                    </header>

                    {content !== null ? (
                        <div
                            className={styles.content}
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                    ) : (
                        <>
                            <div
                                className={styles.content}
                                dangerouslySetInnerHTML={{ __html: article.excerpt.rendered }}
                            />
                            <MembersOnlyNotice membership={membership} />
                        </>
                    )}
                </article>
                <p className={styles.back}>
                    <Link href="/articles">← レシピ一覧へ戻る</Link>
                </p>
            </div>
        </main>
    );
}

// 会員限定の記事を読めない人への案内
function MembersOnlyNotice({ membership }: { membership: Membership | null }) {
    if (membership === "free") {
        return (
            <section className={styles.notice}>
                <h2 className={styles.noticeTitle}>この続きは会員限定です</h2>
                <p>月額プランに登録すると、すべてのレシピを読めます。</p>
                <div className={styles.noticeActions}>
                    <Link href="/pricing" className="btn">
                        月額プランに申し込む
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className={styles.notice}>
            <h2 className={styles.noticeTitle}>この続きは会員限定です</h2>
            <p>会員になると、すべてのレシピを読めます。</p>
            <div className={styles.noticeActions}>
                <Link href="/signup" className="btn">
                    会員登録
                </Link>
                <Link href="/login" className="btn btn-sub">
                    ログイン
                </Link>
            </div>
        </section>
    );
}