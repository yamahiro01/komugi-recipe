import "server-only";
import { cache } from "react";

const API_BASE = `${process.env.WP_API_URL}/wp-json/wp/v2`;

// アプリケーションパスワードで、非公開（会員限定）の記事も読めるようにする
function authHeader(): string {
    const user = process.env.WP_APP_USER!;
    const password = process.env.WP_APP_PASSWORD!;
    return "Basic " + Buffer.from(`${user}:${password}`).toString("base64");
}

export type ArticleSummary = {
    id: number;
    slug: string;
    date: string;
    status: "publish" | "private";
    title: { rendered: string };
    excerpt: { rendered: string };
};

// 要約（本文なし）で使う項目
const SUMMARY_FIELDS = "id,slug,date,status,title,excerpt";

// perPage：何件取るか。書かなければ 20件
export async function getArticles(perPage = 20): Promise<ArticleSummary[]> {
    const params = new URLSearchParams({
        status: "publish,private",
        per_page: String(perPage),
        _fields: SUMMARY_FIELDS,
    });

    const response = await fetch(`${API_BASE}/posts?${params}`, {
        headers: { Authorization: authHeader() },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`記事一覧の取得に失敗しました: ${response.status}`);
    }
    return response.json();
}

// slug で記事を1本探す（本文は取らない）。なければ null
// cache：同じ表示の中で何度呼ばれても、WordPress に聞くのは1回だけにする
export const getArticleSummary = cache(
    async (slug: string): Promise<ArticleSummary | null> => {
        const params = new URLSearchParams({
            slug,
            status: "publish,private",
            _fields: SUMMARY_FIELDS,
        });

        const response = await fetch(`${API_BASE}/posts?${params}`, {
            headers: { Authorization: authHeader() },
            cache: "no-store",
        });

        if (!response.ok) {
            throw new Error(`記事取得に失敗しました: ${response.status}`);
        }

        const articles: ArticleSummary[] = await response.json();
        return articles[0] ?? null;
    },
);

type ArticleContent = {
    content: { rendered: string };
};

// 記事の本文だけを取る。表示していいと決まったあとにだけ呼ぶこと
export async function getArticleContent(id: number): Promise<string> {
    const params = new URLSearchParams({ _fields: "content" });

    const response = await fetch(`${API_BASE}/posts/${id}?${params}`, {
        headers: { Authorization: authHeader() },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`本文の取得に失敗しました: ${response.status}`);
    }

    const article: ArticleContent = await response.json();
    return article.content.rendered;
}