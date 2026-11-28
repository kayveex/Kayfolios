import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import {
    getAllSchoolEvents,
    normalizeCategory,
    normalizeImages,
} from "@/lib/schoolEvents";

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const events = await getAllSchoolEvents();
        return NextResponse.json({ events });
    } catch (error) {
        console.error("GET /api/admin/school-events error:", error);
        return NextResponse.json({ error: "Failed to load school events." }, { status: 500 });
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
                { error: "Event title is required." },
                { status: 400 }
            );
        }

        const category = normalizeCategory(body?.category);
        const eventDate = String(body?.eventDate || "").trim();
        const caption = String(body?.caption || "").trim();
        const images = normalizeImages(body?.images, body?.image);
        const image = images[0] || "";
        const sortOrder = Number.isFinite(Number(body?.sortOrder))
            ? Math.trunc(Number(body.sortOrder))
            : 0;
        const isFeatured = body?.isFeatured !== undefined ? Boolean(body.isFeatured) : true;
        const isPublished = body?.isPublished !== undefined ? Boolean(body.isPublished) : true;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `INSERT INTO school_events (title, category, event_date, caption, image, images, sort_order, is_featured, is_published)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING id, title, category, event_date, caption, image, images, sort_order, is_featured, is_published, created_at, updated_at`,
            [title, category, eventDate, caption, image, images, sortOrder, isFeatured, isPublished]
        );

        revalidatePath("/");
        revalidatePath("/school-events");

        const row = result.rows[0];
        const savedImages = normalizeImages(row.images, row.image);
        return NextResponse.json(
            {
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
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/admin/school-events error:", error);
        return NextResponse.json({ error: "Failed to save school event." }, { status: 500 });
    }
}
