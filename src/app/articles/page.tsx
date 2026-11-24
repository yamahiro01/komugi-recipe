import type { Metadata } from "next";
import Link from "next/link";
import { getArticles } from "@/lib/wp";
import { formatDate } from "@/lib/date";

export const metadata: Metadata = {
    title: "レシピ一覧",
};

export default async function ArticlesPage() {
    const articles = await getArticles();

    return (
        <main>
            <h1>レシピ一覧</h1>
            <ul>
                {articles.map((article) => (
                    <li key={article.id}>
                        <Link href={`/articles/${article.slug}`}>
                            <span>{article.status === "private" ? "会員限定" : "無料"}</span>
                            <h2 dangerouslySetInnerHTML={{ __html: article.title.rendered }} />
                            <div dangerouslySetInnerHTML={{ __html: article.excerpt.rendered }} />
                            <time dateTime={article.date}>{formatDate(article.date)}</time>
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    );
}