import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDbReady } from "@/lib/db";
import {
    getHallOfFameById,
    normalizeHofCategory,
    normalizeOriginType,
    normalizeTechStack,
} from "@/lib/hallOfFame";

export async function PATCH(request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const existing = await getHallOfFameById(params.id);
        if (!existing) {
            return NextResponse.json(
                { error: "Student work not found." },
                { status: 404 }
            );
        }

        const body = await request.json();
        const title = body?.title !== undefined ? String(body.title).trim() : existing.title;
        const studentName =
            body?.studentName !== undefined
                ? String(body.studentName).trim()
                : existing.studentName;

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

        const studentClass =
            body?.studentClass !== undefined
                ? String(body.studentClass).trim()
                : existing.studentClass;
        const studentAvatar =
            body?.studentAvatar !== undefined
                ? String(body.studentAvatar).trim()
                : existing.studentAvatar;
        const studentGithub =
            body?.studentGithub !== undefined
                ? String(body.studentGithub).trim()
                : existing.studentGithub;
        const studentLinkedin =
            body?.studentLinkedin !== undefined
                ? String(body.studentLinkedin).trim()
                : existing.studentLinkedin;
        const studentInstagram =
            body?.studentInstagram !== undefined
                ? String(body.studentInstagram).trim()
                : existing.studentInstagram;
        const category =
            body?.category !== undefined
                ? normalizeHofCategory(body.category)
                : existing.category;
        const originType =
            body?.originType !== undefined
                ? normalizeOriginType(body.originType)
                : existing.originType;
        const awardBadge =
            body?.awardBadge !== undefined
                ? String(body.awardBadge).trim()
                : existing.awardBadge;
        const coverImage =
            body?.coverImage !== undefined
                ? String(body.coverImage).trim()
                : existing.coverImage;
        const summary =
            body?.summary !== undefined ? String(body.summary).trim() : existing.summary;
        const teacherNote =
            body?.teacherNote !== undefined
                ? String(body.teacherNote).trim()
                : existing.teacherNote;
        const techStack =
            body?.techStack !== undefined
                ? normalizeTechStack(body.techStack)
                : existing.techStack;
        const demoUrl =
            body?.demoUrl !== undefined ? String(body.demoUrl).trim() : existing.demoUrl;
        const repoUrl =
            body?.repoUrl !== undefined ? String(body.repoUrl).trim() : existing.repoUrl;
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
            `UPDATE student_hall_of_fame
             SET title = $1,
                 student_name = $2,
                 student_class = $3,
                 student_avatar = $4,
                 student_github = $5,
                 student_linkedin = $6,
                 student_instagram = $7,
                 category = $8,
                 origin_type = $9,
                 award_badge = $10,
                 cover_image = $11,
                 summary = $12,
                 teacher_note = $13,
                 tech_stack = $14,
                 demo_url = $15,
                 repo_url = $16,
                 sort_order = $17,
                 is_featured = $18,
                 is_published = $19,
                 updated_at = NOW()
             WHERE id = $20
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
                existing.id,
            ]
        );

        revalidatePath("/");
        revalidatePath("/hall-of-fame");

        const row = result.rows[0];
        return NextResponse.json({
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
        });
    } catch (error) {
        console.error("PATCH /api/admin/hall-of-fame/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to update student work." },
            { status: 500 }
        );
    }
}

export async function DELETE(_request, { params }) {
    if (!isAdminAuthenticated()) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const numericId = Number(params.id);
        if (!Number.isInteger(numericId) || numericId <= 0) {
            return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
        }

        const pool = await ensureDbReady();
        const result = await pool.query(
            `DELETE FROM student_hall_of_fame WHERE id = $1 RETURNING id`,
            [numericId]
        );

        if (result.rowCount === 0) {
            return NextResponse.json(
                { error: "Student work not found." },
                { status: 404 }
            );
        }

        revalidatePath("/");
        revalidatePath("/hall-of-fame");

        return NextResponse.json({ deleted: true });
    } catch (error) {
        console.error("DELETE /api/admin/hall-of-fame/[id] error:", error);
        return NextResponse.json(
            { error: "Failed to delete student work." },
            { status: 500 }
        );
    }
}
