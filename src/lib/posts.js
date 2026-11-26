import { ensureDbReady } from "./db";

/**
 * Buat slug URL-friendly yang konsisten dari teks judul atau heading
 */
export function slugifyText(text) {
    return (text || "")
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

export const slugifyHeading = slugifyText;

/**
 * Hitung estimasi waktu baca otomatis (~200 kata/menit) dari konten HTML
 */
export function estimateReadTime(htmlContent = "") {
    const plain = htmlContent
        .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const words = plain ? plain.split(" ").length : 0;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
}

/**
 * Bersihkan tag berbahaya dasar (defense-in-depth) lalu ekstrak heading H2 & H3 + suntikkan ID
 */
export function processArticleHtml(rawHtml = "") {
    const sanitized = rawHtml
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
        .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

    const headings = [];
    const usedIds = new Map();

    const htmlContent = sanitized.replace(
        /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
        (match, tag, attrs, inner) => {
            const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
            if (!text) return match;

            const baseId = slugifyText(text) || "section";
            const count = (usedIds.get(baseId) || 0) + 1;
            usedIds.set(baseId, count);
            const id = count === 1 ? baseId : `${baseId}-${count}`;

            const level = tag.toLowerCase() === "h2" ? 2 : 3;
            headings.push({ level, text, id });

            const cleanAttrs = attrs.replace(/\s+id=(?:"[^"]*"|'[^']*')/gi, "");
            return `<${tag} id="${id}"${cleanAttrs}>${inner}</${tag}>`;
        }
    );

    return { htmlContent, headings };
}

function mapRowToPost(row) {
    const displayDate = row.published_at || row.created_at;
    return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        excerpt: row.excerpt || "",
        content: row.content || "",
        coverImage: row.cover_image || null,
        tags: Array.isArray(row.tags) ? row.tags : [],
        status: row.status,
        readTime: row.read_time || estimateReadTime(row.content || ""),
        date: displayDate ? new Date(displayDate).toISOString() : "",
        publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : "",
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : "",
    };
}

/**
 * Ambil semua artikel dari PostgreSQL (default hanya published untuk blog publik)
 */
export async function getAllPosts({ includeDrafts = false } = {}) {
    const pool = await ensureDbReady();
    const whereClause = includeDrafts ? "" : "WHERE status = 'published'";
    const result = await pool.query(`
        SELECT id, slug, title, excerpt, content, cover_image, tags, status, read_time, published_at, created_at, updated_at
        FROM posts
        ${whereClause}
        ORDER BY COALESCE(published_at, created_at) DESC, id DESC
    `);

    return result.rows.map(mapRowToPost);
}

/**
 * Ambil daftar tag unik beserta jumlah artikel
 */
export async function getAllTags(posts) {
    const list = posts || (await getAllPosts());
    const tagMap = new Map();

    list.forEach((post) => {
        post.tags.forEach((tag) => {
            tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
        });
    });

    return Array.from(tagMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Ambil satu artikel berdasarkan slug lengkap dengan htmlContent & headings TOC
 */
export async function getPostBySlug(slug, { includeDrafts = false } = {}) {
    const pool = await ensureDbReady();
    const statusFilter = includeDrafts ? "" : "AND status = 'published'";
    const result = await pool.query(
        `SELECT id, slug, title, excerpt, content, cover_image, tags, status, read_time, published_at, created_at, updated_at
         FROM posts
         WHERE slug = $1 ${statusFilter}
         LIMIT 1`,
        [slug]
    );

    if (result.rowCount === 0) return null;

    const post = mapRowToPost(result.rows[0]);
    const { htmlContent, headings } = processArticleHtml(post.content);

    return {
        ...post,
        htmlContent,
        headings,
    };
}

/**
 * Ambil satu artikel berdasarkan ID (untuk halaman edit admin)
 */
export async function getPostById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const pool = await ensureDbReady();
    const result = await pool.query(
        `SELECT id, slug, title, excerpt, content, cover_image, tags, status, read_time, published_at, created_at, updated_at
         FROM posts
         WHERE id = $1
         LIMIT 1`,
        [numericId]
    );

    if (result.rowCount === 0) return null;
    return mapRowToPost(result.rows[0]);
}

/**
 * Ambil artikel sebelum dan sesudah artikel aktif
 */
export async function getAdjacentPosts(slug) {
    const posts = await getAllPosts({ includeDrafts: false });
    const index = posts.findIndex((p) => p.slug === slug);

    if (index === -1) {
        return { prevPost: null, nextPost: null };
    }

    return {
        nextPost: index > 0 ? posts[index - 1] : null,
        prevPost: index < posts.length - 1 ? posts[index + 1] : null,
    };
}

/**
 * Pastikan slug unik saat create atau update
 */
export async function generateUniqueSlug(desiredSlug, excludeId = null) {
    const pool = await ensureDbReady();
    const base = slugifyText(desiredSlug) || `post-${Date.now()}`;
    let candidate = base;
    let suffix = 2;

    while (true) {
        const res = excludeId
            ? await pool.query(`SELECT id FROM posts WHERE slug = $1 AND id <> $2 LIMIT 1`, [
                  candidate,
                  excludeId,
              ])
            : await pool.query(`SELECT id FROM posts WHERE slug = $1 LIMIT 1`, [candidate]);

        if (res.rowCount === 0) return candidate;
        candidate = `${base}-${suffix}`;
        suffix += 1;
    }
}
