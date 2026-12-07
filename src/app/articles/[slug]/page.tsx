import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/date";
import { getArticleContent, getArticleSummary } from "@/lib/wp";
import { getMembership, canReadArticle, type Membership } from "@/lib/membership";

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
        <main>
            <article>
                <span>{isMembersOnly ? "会員限定" : "無料"}</span>
                <h1 dangerouslySetInnerHTML={{ __html: article.title.rendered }} />
                <time dateTime={article.date}>{formatDate(article.date)}</time>

                {content !== null ? (
                    <div dangerouslySetInnerHTML={{ __html: content }} />
                ) : (
                    <>
                        <div dangerouslySetInnerHTML={{ __html: article.excerpt.rendered }} />
                        <MembersOnlyNotice membership={membership} />
                    </>
                )}
            </article>

            <Link href="/articles">レシピ一覧へ戻る</Link>
        </main>
    );
}

// 会員限定の記事を読めない人への案内
function MembersOnlyNotice({ membership }: { membership: Membership | null }) {
    if (membership === "free") {
        return (
            <section>
                <h2>この続きは会員限定です</h2>
                <p>月額プランに登録すると、すべてのレシピを読めます。</p>
                <Link href="/pricing">月額プランに申し込む</Link>
            </section>
        );
    }

    return (
        <section>
            <h2>この続きは会員限定です</h2>
            <p>会員になると、すべてのレシピを読めます。</p>
            <Link href="/signup">会員登録</Link>
            <Link href="/login">ログイン</Link>
        </section>
    );
}