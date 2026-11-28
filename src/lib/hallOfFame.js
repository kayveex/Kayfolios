import { ensureDbReady } from "./db";

export const HALL_OF_FAME_ORIGIN_LABELS = {
    ClassProject: "Class Project",
    Extracurricular: "Extracurricular",
    Personal: "Personal Work",
    Competition: "Competition Entry",
};

function mapRowToHallOfFame(row) {
    if (!row) return null;
    return {
        id: row.id,
        title: row.title,
        studentName: row.student_name || "",
        studentClass: row.student_class || "",
        studentAvatar: row.student_avatar || "",
        studentGithub: row.student_github || "",
        studentLinkedin: row.student_linkedin || "",
        studentInstagram: row.student_instagram || "",
        category: row.category || "WebApp",
        originType: row.origin_type || "ClassProject",
        awardBadge: row.award_badge || "",
        coverImage: row.cover_image || "",
        summary: row.summary || "",
        teacherNote: row.teacher_note || "",
        techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
        demoUrl: row.demo_url || "",
        repoUrl: row.repo_url || "",
        sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
        isFeatured: Boolean(row.is_featured),
        isPublished: row.is_published !== undefined ? Boolean(row.is_published) : true,
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
}

export function normalizeHofCategory(input) {
    const cleaned = String(input || "")
        .trim()
        .replace(/^#/, "")
        .replace(/\s+/g, "");
    return cleaned || "WebApp";
}

export function normalizeOriginType(input) {
    const val = String(input || "").trim();
    return Object.prototype.hasOwnProperty.call(HALL_OF_FAME_ORIGIN_LABELS, val)
        ? val
        : "ClassProject";
}

export function normalizeTechStack(input) {
    if (Array.isArray(input)) {
        return input.map((t) => String(t).trim()).filter(Boolean);
    }
    return String(input || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
}

export async function getAllHallOfFame({
    featuredOnly = false,
    publishedOnly = false,
    limit = null,
} = {}) {
    const pool = await ensureDbReady();
    const conditions = [];
    if (publishedOnly) conditions.push("is_published = true");
    if (featuredOnly) conditions.push("is_featured = true");

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const params = [];
    let limitClause = "";
    if (Number.isInteger(limit) && limit > 0) {
        params.push(limit);
        limitClause = `LIMIT $${params.length}`;
    }

    const result = await pool.query(
        `SELECT id, title, student_name, student_class, student_avatar,
                student_github, student_linkedin, student_instagram,
                category, origin_type, award_badge, cover_image,
                summary, teacher_note, tech_stack, demo_url, repo_url,
                sort_order, is_featured, is_published, created_at, updated_at
         FROM student_hall_of_fame
         ${whereClause}
         ORDER BY sort_order ASC, id DESC
         ${limitClause}`,
        params
    );

    return result.rows.map(mapRowToHallOfFame);
}

export async function getHallOfFameById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const pool = await ensureDbReady();
    const result = await pool.query(
        `SELECT id, title, student_name, student_class, student_avatar,
                student_github, student_linkedin, student_instagram,
                category, origin_type, award_badge, cover_image,
                summary, teacher_note, tech_stack, demo_url, repo_url,
                sort_order, is_featured, is_published, created_at, updated_at
         FROM student_hall_of_fame
         WHERE id = $1
         LIMIT 1`,
        [numericId]
    );
    return mapRowToHallOfFame(result.rows[0]);
}

export function getHallOfFameCategories(items = []) {
    const counts = new Map();
    for (const item of items) {
        const cat = item.category || "WebApp";
        counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
}
