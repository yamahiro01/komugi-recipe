import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/date";
import { getArticleContent, getArticleSummary } from "@/lib/wp";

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

    // 3-3 では、会員限定の記事は誰にも本文を出さない（会員の判定は 3-4 で入れる）
    const content = isMembersOnly ? null : await getArticleContent(article.id);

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
                        <section>
                            <h2>この続きは会員限定です</h2>
                            <p>会員になると、すべてのレシピを読めます。</p>
                            <Link href="/signup">会員登録</Link>
                            <Link href="/login">ログイン</Link>
                        </section>
                    </>
                )}
            </article>

            <Link href="/articles">レシピ一覧へ戻る</Link>
        </main>
    );
}