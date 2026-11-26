import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { estimateReadTime, generateUniqueSlug, getPostById } from "@/lib/posts";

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

export async function GET(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const post = await getPostById(params.id);
    if (!post) {
        return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    return NextResponse.json({ post });
}

export async function PATCH(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getPostById(params.id);
        if (!existing) {
            return NextResponse.json({ error: "Post not found." }, { status: 404 });
        }

        const body = await request.json();
        const title = body?.title !== undefined ? String(body.title).trim() : existing.title;
        if (!title) {
            return NextResponse.json(
                { error: "Post title is required." },
                { status: 400 }
            );
        }

        const content = body?.content !== undefined ? String(body.content) : existing.content;
        const excerpt = body?.excerpt !== undefined ? String(body.excerpt).trim() : existing.excerpt;
        const coverImage =
            body?.coverImage !== undefined
                ? body.coverImage
                    ? String(body.coverImage).trim()
                    : null
                : existing.coverImage;
        const tags = body?.tags !== undefined ? normalizeTags(body.tags) : existing.tags;
        const status =
            body?.status !== undefined
                ? body.status === "published"
                    ? "published"
                    : "draft"
                : existing.status;

        const readTime =
            body?.readTime !== undefined
                ? String(body.readTime).trim() || estimateReadTime(content)
                : existing.readTime;

        const slug =
            body?.slug !== undefined && body.slug !== existing.slug
                ? await generateUniqueSlug(body.slug || title, existing.id)
                : existing.slug;

        let publishedAt = existing.publishedAt;
        if (body?.publishedAt !== undefined) {
            if (body.publishedAt) {
                const parsed = new Date(body.publishedAt);
                publishedAt = Number.isNaN(parsed.getTime()) ? existing.publishedAt : parsed.toISOString();
            } else {
                publishedAt = null;
            }
        } else if (status === "published" && !existing.publishedAt) {
            publishedAt = new Date().toISOString();
        }

        const pool = await ensureDbReady();
        const result = await pool.query(
            `UPDATE posts
             SET slug = $1,
                 title = $2,
                 excerpt = $3,
                 content = $4,
                 cover_image = $5,
                 tags = $6,
                 status = $7,
                 read_time = $8,
                 published_at = $9,
                 updated_at = NOW()
             WHERE id = $10
             RETURNING id, slug, title, excerpt, content, cover_image, tags, status, read_time, published_at, created_at, updated_at`,
            [slug, title, excerpt, content, coverImage, tags, status, readTime, publishedAt, existing.id]
        );

        revalidatePath("/");
        revalidatePath("/blog");
        revalidatePath(`/blog/${existing.slug}`);
        revalidatePath(`/blog/${slug}`);

        const row = result.rows[0];
        return NextResponse.json({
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
        });
    } catch (error) {
        console.error("PATCH /api/admin/posts/[id] error:", error);
        return NextResponse.json({ error: "Failed to update post." }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getPostById(params.id);
        if (!existing) {
            return NextResponse.json({ error: "Post not found." }, { status: 404 });
        }

        const pool = await ensureDbReady();
        await pool.query(`DELETE FROM posts WHERE id = $1`, [existing.id]);

        revalidatePath("/");
        revalidatePath("/blog");
        revalidatePath(`/blog/${existing.slug}`);

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/posts/[id] error:", error);
        return NextResponse.json({ error: "Failed to delete post." }, { status: 500 });
    }
}
