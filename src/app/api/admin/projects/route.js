import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import { getAllProjects, normalizeTechnologies } from "@/lib/projects";

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const projects = await getAllProjects();
        return NextResponse.json({ projects });
    } catch (error) {
        console.error("GET /api/admin/projects error:", error);
        return NextResponse.json({ error: "Failed to load projects." }, { status: 500 });
    }
}

export async function POST(request) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const name = String(body?.name || "").trim();
        if (!name) {
            return NextResponse.json(
                { error: "Project name is required." },
                { status: 400 }
            );
        }

        const description = String(body?.description || "").trim();
        const technologies = normalizeTechnologies(body?.technologies);
        const image = String(body?.image || "").trim();
        const url = String(body?.url || "").trim();
        const sortOrder = Number.isFinite(Number(body?.sortOrder))
            ? Math.trunc(Number(body.sortOrder))
            : 0;
        const isFeatured = body?.isFeatured !== undefined ? Boolean(body.isFeatured) : true;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `INSERT INTO projects (name, description, technologies, image, url, sort_order, is_featured)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id, name, description, technologies, image, url, sort_order, is_featured, created_at, updated_at`,
            [name, description, technologies, image, url, sortOrder, isFeatured]
        );

        revalidatePath("/");
        revalidatePath("/projects");

        const row = result.rows[0];
        return NextResponse.json(
            {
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
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/admin/projects error:", error);
        return NextResponse.json({ error: "Failed to save project." }, { status: 500 });
    }
}
