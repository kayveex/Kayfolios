import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { estimateReadTime, generateUniqueSlug, getAllPosts } from "@/lib/posts";

function normalizeTags(tags) {
    if (!Array.isArray(tags)) return [];
    const seen = new Set();
    const cleaned = [];
    for (const raw of tags) {
        const t = String(raw || "").trim().toLowerCase().replace(/^#/, "");
        if (t && !seen.has(t)) {
            seen.add(t);
            cleaned.push(t);
        }
    }
    return cleaned;
}

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const posts = await getAllPosts({ includeDrafts: true });
        return NextResponse.json({ posts });
    } catch (error) {
        console.error("GET /api/admin/posts error:", error);
        return NextResponse.json({ error: "Failed to load posts." }, { status: 500 });
    }
}

export async function POST(request) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const title = String(body?.title || "").trim();
        if (!title) {
            return NextResponse.json(
                { error: "Post title is required." },
                { status: 400 }
            );
        }

        const pool = await ensureDbReady();
        const status = body?.status === "published" ? "published" : "draft";
        const content = String(body?.content || "");
        const excerpt = String(body?.excerpt || "").trim();
        const coverImage = body?.coverImage ? String(body.coverImage).trim() : null;
        const tags = normalizeTags(body?.tags);
        const readTime = body?.readTime ? String(body.readTime).trim() : estimateReadTime(content);
        const slug = await generateUniqueSlug(body?.slug || title);

        let publishedAt = null;
        if (body?.publishedAt) {
            const parsed = new Date(body.publishedAt);
            if (!Number.isNaN(parsed.getTime())) {
                publishedAt = parsed.toISOString();
            }
        } else if (status === "published") {
            publishedAt = new Date().toISOString();
        }

        const result = await pool.query(
            `INSERT INTO posts (slug, title, excerpt, content, cover_image, tags, status, read_time, published_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id, slug, title, excerpt, content, cover_image, tags, status, read_time, published_at, created_at, updated_at`,
            [slug, title, excerpt, content, coverImage, tags, status, readTime, publishedAt]
        );

        revalidatePath("/");
        revalidatePath("/blog");
        revalidatePath(`/blog/${slug}`);

        const row = result.rows[0];
        return NextResponse.json(
            {
                post: {
                    id: row.id,
                    slug: row.slug,
                    title: row.title,
                    excerpt: row.excerpt,
                    content: row.content,
                    coverImage: row.cover_image,
                    tags: row.tags,
                    status: row.status,
                    readTime: row.read_time,
                    publishedAt: row.published_at,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/admin/posts error:", error);
        return NextResponse.json({ error: "Failed to save post." }, { status: 500 });
    }
}
