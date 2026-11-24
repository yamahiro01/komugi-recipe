import "server-only";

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

// 一覧で使う項目だけを取る（本文は取らない）
const LIST_FIELDS = "id,slug,date,status,title,excerpt";

export async function getArticles(): Promise<ArticleSummary[]> {
    const params = new URLSearchParams({
        status: "publish,private",
        per_page: "20",
        _fields: LIST_FIELDS,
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