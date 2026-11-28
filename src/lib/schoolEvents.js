import { ensureDbReady } from "./db";

export function normalizeImages(imagesInput, fallbackImage = "") {
    const rawList = Array.isArray(imagesInput)
        ? imagesInput
        : typeof imagesInput === "string" && imagesInput.trim()
        ? [imagesInput]
        : [];
    const seen = new Set();
    const cleaned = [];

    for (const raw of rawList) {
        const url = String(raw || "").trim();
        if (url && !seen.has(url)) {
            seen.add(url);
            cleaned.push(url);
        }
    }

    const fb = String(fallbackImage || "").trim();
    if (cleaned.length === 0 && fb) {
        cleaned.push(fb);
    }

    return cleaned;
}

function mapRowToSchoolEvent(row) {
    if (!row) return null;
    const images = normalizeImages(row.images, row.image);
    return {
        id: row.id,
        title: row.title,
        category: row.category || "SchoolEvent",
        eventDate: row.event_date || "",
        caption: row.caption || "",
        image: images[0] || "",
        images,
        sortOrder: Number.isFinite(row.sort_order) ? row.sort_order : 0,
        isFeatured: Boolean(row.is_featured),
        isPublished: Boolean(row.is_published),
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null,
    };
}

export function normalizeCategory(input) {
    const cleaned = String(input || "")
        .trim()
        .replace(/^#/, "")
        .replace(/\s+/g, "");
    return cleaned || "SchoolEvent";
}

export async function getAllSchoolEvents({
    publishedOnly = false,
    featuredOnly = false,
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
        `SELECT id, title, category, event_date, caption, image, images, sort_order, is_featured, is_published, created_at, updated_at
         FROM school_events
         ${whereClause}
         ORDER BY sort_order ASC, id DESC
         ${limitClause}`,
        params
    );

    return result.rows.map(mapRowToSchoolEvent);
}

export async function getSchoolEventById(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) return null;

    const pool = await ensureDbReady();
    const result = await pool.query(
        `SELECT id, title, category, event_date, caption, image, images, sort_order, is_featured, is_published, created_at, updated_at
         FROM school_events
         WHERE id = $1
         LIMIT 1`,
        [numericId]
    );
    return mapRowToSchoolEvent(result.rows[0]);
}

export function getSchoolEventCategories(events = []) {
    const counts = new Map();
    for (const ev of events) {
        const cat = ev.category || "SchoolEvent";
        counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
}
