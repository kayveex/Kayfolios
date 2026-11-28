import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import {
    getAllHallOfFame,
    normalizeHofCategory,
    normalizeOriginType,
    normalizeTechStack,
} from "@/lib/hallOfFame";

export async function GET() {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const items = await getAllHallOfFame();
        return NextResponse.json({ items });
    } catch (error) {
        console.error("GET /api/admin/hall-of-fame error:", error);
        return NextResponse.json(
            { error: "Failed to load student hall of fame items." },
            { status: 500 }
        );
    }
}

export async function POST(request) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await request.json();
        const title = String(body?.title || "").trim();
        const studentName = String(body?.studentName || "").trim();

        if (!title) {
            return NextResponse.json(
                { error: "Project title is required." },
                { status: 400 }
            );
        }
        if (!studentName) {
            return NextResponse.json(
                { error: "Student name is required." },
                { status: 400 }
            );
        }

        const studentClass = String(body?.studentClass || "").trim();
        const studentAvatar = String(body?.studentAvatar || "").trim();
        const studentGithub = String(body?.studentGithub || "").trim();
        const studentLinkedin = String(body?.studentLinkedin || "").trim();
        const studentInstagram = String(body?.studentInstagram || "").trim();
        const category = normalizeHofCategory(body?.category);
        const originType = normalizeOriginType(body?.originType);
        const awardBadge = String(body?.awardBadge || "").trim();
        const coverImage = String(body?.coverImage || "").trim();
        const summary = String(body?.summary || "").trim();
        const teacherNote = String(body?.teacherNote || "").trim();
        const techStack = normalizeTechStack(body?.techStack);
        const demoUrl = String(body?.demoUrl || "").trim();
        const repoUrl = String(body?.repoUrl || "").trim();
        const sortOrder = Number.isFinite(Number(body?.sortOrder))
            ? Math.trunc(Number(body.sortOrder))
            : 0;
        const isFeatured = body?.isFeatured !== undefined ? Boolean(body.isFeatured) : true;
        const isPublished = body?.isPublished !== undefined ? Boolean(body.isPublished) : true;

        const pool = await ensureDbReady();
        const result = await pool.query(
            `INSERT INTO student_hall_of_fame (
                title, student_name, student_class, student_avatar,
                student_github, student_linkedin, student_instagram,
                category, origin_type, award_badge, cover_image,
                summary, teacher_note, tech_stack, demo_url, repo_url,
                sort_order, is_featured, is_published
            )
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
             RETURNING id, title, student_name, student_class, student_avatar,
                       student_github, student_linkedin, student_instagram,
                       category, origin_type, award_badge, cover_image,
                       summary, teacher_note, tech_stack, demo_url, repo_url,
                       sort_order, is_featured, is_published, created_at, updated_at`,
            [
                title,
                studentName,
                studentClass,
                studentAvatar,
                studentGithub,
                studentLinkedin,
                studentInstagram,
                category,
                originType,
                awardBadge,
                coverImage,
                summary,
                teacherNote,
                techStack,
                demoUrl,
                repoUrl,
                sortOrder,
                isFeatured,
                isPublished,
            ]
        );

        revalidatePath("/");
        revalidatePath("/hall-of-fame");

        const row = result.rows[0];
        return NextResponse.json(
            {
                item: {
                    id: row.id,
                    title: row.title,
                    studentName: row.student_name,
                    studentClass: row.student_class,
                    studentAvatar: row.student_avatar,
                    studentGithub: row.student_github,
                    studentLinkedin: row.student_linkedin,
                    studentInstagram: row.student_instagram,
                    category: row.category,
                    originType: row.origin_type,
                    awardBadge: row.award_badge,
                    coverImage: row.cover_image,
                    summary: row.summary,
                    teacherNote: row.teacher_note,
                    techStack: row.tech_stack,
                    demoUrl: row.demo_url,
                    repoUrl: row.repo_url,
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
        console.error("POST /api/admin/hall-of-fame error:", error);
        return NextResponse.json(
            { error: "Failed to save student work." },
            { status: 500 }
        );
    }
}
