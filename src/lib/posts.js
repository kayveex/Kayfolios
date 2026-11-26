import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "src/content/posts");

/**
 * Buat slug ID yang konsisten dari teks heading
 */
export function slugifyHeading(text) {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
}

/**
 * Hitung estimasi waktu baca otomatis (~200 kata/menit)
 */
function estimateReadTime(content) {
    const words = content
        .replace(/```[\s\S]*?```/g, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} menit baca`;
}

/**
 * Ekstrak heading H2 & H3 untuk Table of Contents (mengabaikan code block)
 */
export function extractHeadings(content) {
    const cleanContent = content.replace(/```[\s\S]*?```/g, "");
    const headingRegex = /^(#{2,3})\s+(.+)$/gm;
    const headings = [];
    let match;

    while ((match = headingRegex.exec(cleanContent)) !== null) {
        const level = match[1].length;
        const text = match[2].replace(/[*_`~]/g, "").trim();
        headings.push({
            level,
            text,
            id: slugifyHeading(text),
        });
    }

    return headings;
}

/**
 * Ambil semua slug dari file MDX yang ada di folder posts
 */
export function getAllSlugs() {
    if (!fs.existsSync(postsDirectory)) return [];
    const fileNames = fs.readdirSync(postsDirectory);
    return fileNames
        .filter((file) => file.endsWith(".mdx"))
        .map((file) => file.replace(/\.mdx$/, ""));
}

/**
 * Ambil semua post beserta frontmatter-nya, diurutkan dari yang terbaru
 */
export function getAllPosts() {
    const slugs = getAllSlugs();

    const posts = slugs.map((slug) => {
        const fullPath = path.join(postsDirectory, `${slug}.mdx`);
        const fileContents = fs.readFileSync(fullPath, "utf8");
        const { data, content } = matter(fileContents);

        return {
            slug,
            title: data.title || "Untitled",
            date: data.date || "",
            tags: Array.isArray(data.tags) ? data.tags : [],
            excerpt: data.excerpt || "",
            coverImage: data.coverImage || null,
            readTime: data.readTime || estimateReadTime(content),
        };
    });

    return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
}

/**
 * Ambil daftar tag unik beserta jumlah artikel per tag
 */
export function getAllTags(posts = getAllPosts()) {
    const tagMap = new Map();
    posts.forEach((post) => {
        post.tags.forEach((tag) => {
            tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
        });
    });

    return Array.from(tagMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Ambil satu post lengkap berdasarkan slug (termasuk raw content & headings)
 */
export function getPostBySlug(slug) {
    const fullPath = path.join(postsDirectory, `${slug}.mdx`);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
        slug,
        content,
        headings: extractHeadings(content),
        title: data.title || "Untitled",
        date: data.date || "",
        tags: Array.isArray(data.tags) ? data.tags : [],
        excerpt: data.excerpt || "",
        coverImage: data.coverImage || null,
        readTime: data.readTime || estimateReadTime(content),
    };
}

/**
 * Ambil artikel sebelum dan sesudah artikel aktif untuk navigasi bawah
 */
export function getAdjacentPosts(slug) {
    const posts = getAllPosts();
    const index = posts.findIndex((p) => p.slug === slug);

    if (index === -1) {
        return { prevPost: null, nextPost: null };
    }

    return {
        nextPost: index > 0 ? posts[index - 1] : null,
        prevPost: index < posts.length - 1 ? posts[index + 1] : null,
    };
}
