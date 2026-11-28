import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { getProjectById, normalizeTechnologies } from "@/lib/projects";

export async function PATCH(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getProjectById(params.id);
        if (!existing) {
            return NextResponse.json({ error: "Project not found." }, { status: 404 });
        }

        const body = await request.json();
        const name = body?.name !== undefined ? String(body.name).trim() : existing.name;
        if (!name) {
            return NextResponse.json(
                { error: "Project name is required." },
                { status: 400 }
            );
        }

        const description =
            body?.description !== undefined
                ? String(body.description).trim()
                : existing.description;
        const technologies =
            body?.technologies !== undefined
                ? normalizeTechnologies(body.technologies)
                : existing.technologies;
        const image = body?.image !== undefined ? String(body.image).trim() : existing.image;
        const url = body?.url !== undefined ? String(body.url).trim() : existing.url;
        const sortOrder =
            body?.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
                ? Math.trunc(Number(body.sortOrder))
                : existing.sortOrder;
        const isFeatured =
            body?.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `UPDATE projects
             SET name = $1,
                 description = $2,
                 technologies = $3,
                 image = $4,
                 url = $5,
                 sort_order = $6,
                 is_featured = $7,
                 updated_at = NOW()
             WHERE id = $8
             RETURNING id, name, description, technologies, image, url, sort_order, is_featured, created_at, updated_at`,
            [name, description, technologies, image, url, sortOrder, isFeatured, existing.id]
        );

        revalidatePath("/");
        revalidatePath("/projects");

        const row = result.rows[0];
        return NextResponse.json({
            project: {
                id: row.id,
                name: row.name,
                description: row.description,
                technologies: row.technologies,
                image: row.image,
                url: row.url,
                sortOrder: row.sort_order,
                isFeatured: row.is_featured,
                createdAt: row.created_at,
                updatedAt: row.updated_at,
            },
        });
    } catch (error) {
        console.error("PATCH /api/admin/projects/[id] error:", error);
        return NextResponse.json({ error: "Failed to update project." }, { status: 500 });
    }
}

export async function DELETE(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getProjectById(params.id);
        if (!existing) {
            return NextResponse.json({ error: "Project not found." }, { status: 404 });
        }

        const pool = await ensureDbReady();
        await pool.query(`DELETE FROM projects WHERE id = $1`, [existing.id]);

        revalidatePath("/");
        revalidatePath("/projects");

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/projects/[id] error:", error);
        return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
    }
}
