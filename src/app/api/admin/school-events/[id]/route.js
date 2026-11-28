import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import {
    getSchoolEventById,
    normalizeCategory,
    normalizeImages,
} from "@/lib/schoolEvents";

export async function PATCH(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getSchoolEventById(params.id);
        if (!existing) {
            return NextResponse.json({ error: "School event not found." }, { status: 404 });
        }

        const body = await request.json();
        const title = body?.title !== undefined ? String(body.title).trim() : existing.title;
        if (!title) {
            return NextResponse.json(
                { error: "Event title is required." },
                { status: 400 }
            );
        }

        const category =
            body?.category !== undefined ? normalizeCategory(body.category) : existing.category;
        const eventDate =
            body?.eventDate !== undefined ? String(body.eventDate).trim() : existing.eventDate;
        const caption =
            body?.caption !== undefined ? String(body.caption).trim() : existing.caption;

        let images = existing.images;
        if (body?.images !== undefined) {
            images = normalizeImages(body.images);
        } else if (body?.image !== undefined) {
            images = normalizeImages(body.image);
        }
        const image = images[0] || "";

        const sortOrder =
            body?.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
                ? Math.trunc(Number(body.sortOrder))
                : existing.sortOrder;
        const isFeatured =
            body?.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured;
        const isPublished =
            body?.isPublished !== undefined ? Boolean(body.isPublished) : existing.isPublished;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `UPDATE school_events
             SET title = $1,
                 category = $2,
                 event_date = $3,
                 caption = $4,
                 image = $5,
                 images = $6,
                 sort_order = $7,
                 is_featured = $8,
                 is_published = $9,
                 updated_at = NOW()
             WHERE id = $10
             RETURNING id, title, category, event_date, caption, image, images, sort_order, is_featured, is_published, created_at, updated_at`,
            [
                title,
                category,
                eventDate,
                caption,
                image,
                images,
                sortOrder,
                isFeatured,
                isPublished,
                existing.id,
            ]
        );

        revalidatePath("/");
        revalidatePath("/school-events");

        const row = result.rows[0];
        const savedImages = normalizeImages(row.images, row.image);
        return NextResponse.json({
            event: {
                id: row.id,
                title: row.title,
                category: row.category,
                eventDate: row.event_date,
                caption: row.caption,
                image: savedImages[0] || "",
                images: savedImages,
                sortOrder: row.sort_order,
                isFeatured: row.is_featured,
                isPublished: row.is_published,
                createdAt: row.created_at,
                updatedAt: row.updated_at,
            },
        });
    } catch (error) {
        console.error("PATCH /api/admin/school-events/[id] error:", error);
        return NextResponse.json({ error: "Failed to update school event." }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getSchoolEventById(params.id);
        if (!existing) {
            return NextResponse.json({ error: "School event not found." }, { status: 404 });
        }

        const pool = await ensureDbReady();
        await pool.query(`DELETE FROM school_events WHERE id = $1`, [existing.id]);

        revalidatePath("/");
        revalidatePath("/school-events");

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/school-events/[id] error:", error);
        return NextResponse.json({ error: "Failed to delete school event." }, { status: 500 });
    }
}
