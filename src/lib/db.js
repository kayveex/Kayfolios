import { Pool } from "pg";

const globalForPg = globalThis;

function getPool() {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not configured in environment variables.");
    }

    if (!globalForPg.__kayfoliosPool) {
        globalForPg.__kayfoliosPool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: { rejectUnauthorized: false },
            max: 5,
            idleTimeoutMillis: 30000,
        });
    }

    return globalForPg.__kayfoliosPool;
}

const INITIAL_POSTS = [
    {
        slug: "hello-world",
        title: "Hello World — Blog Ini Resmi Aktif!",
        excerpt: "Post pertama di blog ini. Cerita singkat tentang siapa aku dan kenapa aku mulai nulis.",
        cover_image: "/assets/head_pic.png",
        tags: ["personal", "intro"],
        status: "published",
        read_time: "3 menit baca",
        published_at: "2024-11-26T10:00:00Z",
        content: `
<h2>Halo, Selamat Datang! 👋</h2>
<p>Namaku <strong>Kornelius Rhesa</strong>, seorang Web Developer dan Project Manager yang suka ngulik hal-hal baru di dunia teknologi.</p>
<p>Setelah sekian lama menunda, akhirnya aku memutuskan untuk mulai nulis secara rutin. Blog ini akan jadi tempat aku berbagi:</p>
<ul>
  <li>💡 Hal-hal yang aku pelajari setiap hari</li>
  <li>🛠️ Tutorial dan tips seputar web development</li>
  <li>📖 Pengalaman kerja dan project yang lagi dikerjain</li>
  <li>🎯 Opini tentang teknologi, tools, dan workflow</li>
</ul>
<hr />
<h2>Kenapa Nulis?</h2>
<blockquote><p><em>"If you quit when you suck, you will suck forever."</em> — Mori Calliope</p></blockquote>
<p>Kutipan itu udah lama nempel di kepalaku. Nulis adalah salah satu skill yang bisa diasah — dan satu-satunya cara untuk jadi lebih baik adalah dengan terus melakukannya, meski hasilnya masih jauh dari sempurna.</p>
<h2>Stack Blog Ini</h2>
<p>Blog ini dibangun di atas portfolio website-ku yang sudah ada sebelumnya:</p>
<ul>
  <li><strong>Next.js 14</strong> (App Router)</li>
  <li><strong>Tailwind CSS</strong></li>
  <li><strong>PostgreSQL (Supabase)</strong> untuk menyimpan artikel &amp; media</li>
  <li><strong>Blogger-style Admin Dashboard</strong> dengan Tiptap Rich Text Editor</li>
</ul>
<p>Simpel, cepat, dan siap berkembang. 🚀</p>
<hr />
<p>Kalau kamu punya pertanyaan atau mau ngobrol, jangan ragu reach out lewat Discord atau email. Link-nya ada di halaman utama.</p>
<p>Sampai di post berikutnya! ✌️</p>
        `.trim(),
    },
    {
        slug: "belajar-nextjs-app-router",
        title: "Belajar Next.js App Router dari Nol",
        excerpt: "Panduan singkat memahami perbedaan Pages Router vs App Router di Next.js 14, dan kapan harus pakai yang mana.",
        cover_image: "/assets/FoodBless.png",
        tags: ["nextjs", "react", "web-dev"],
        status: "published",
        read_time: "7 menit baca",
        published_at: "2024-11-20T10:00:00Z",
        content: `
<h2>Apa itu App Router?</h2>
<p>Next.js 13 memperkenalkan <strong>App Router</strong> sebagai pendekatan baru untuk routing. Berbeda dari Pages Router yang sudah ada sebelumnya, App Router dibangun di atas <strong>React Server Components (RSC)</strong>.</p>
<hr />
<h2>Perbedaan Utama: Pages Router vs App Router</h2>
<table>
  <thead>
    <tr><th>Fitur</th><th>Pages Router</th><th>App Router</th></tr>
  </thead>
  <tbody>
    <tr><td>Folder</td><td><code>pages/</code></td><td><code>app/</code></td></tr>
    <tr><td>Default component</td><td>Client Component</td><td>Server Component</td></tr>
    <tr><td>Data fetching</td><td><code>getServerSideProps</code></td><td><code>async/await</code> langsung di komponen</td></tr>
    <tr><td>Layout</td><td><code>_app.js</code></td><td><code>layout.js</code></td></tr>
  </tbody>
</table>
<hr />
<h2>Server Component vs Client Component</h2>
<p>Ini adalah konsep paling penting di App Router.</p>
<h3>Server Component (default)</h3>
<ul>
  <li>Render di server, HTML dikirim ke browser</li>
  <li>Bisa langsung akses database dan env secret</li>
  <li><strong>Tidak bisa</strong> pakai <code>useState</code>, <code>useEffect</code>, atau event handler</li>
</ul>
<pre><code>// app/blog/page.jsx — Server Component
import { getAllPosts } from '@/lib/posts';

export default async function BlogPage() {
    const posts = await getAllPosts();
    return &lt;div&gt;{posts.map(p =&gt; &lt;div key={p.slug}&gt;{p.title}&lt;/div&gt;)}&lt;/div&gt;;
}</code></pre>
<h3>Client Component</h3>
<ul>
  <li>Tambahkan <code>"use client"</code> di baris pertama</li>
  <li>Bisa pakai hooks React dan event browser</li>
</ul>
<hr />
<h2>Tips: Kapan Pakai Client Component?</h2>
<p>Pakai <code>"use client"</code> <strong>hanya kalau</strong> kamu butuh:</p>
<ul>
  <li><code>useState</code>, <code>useReducer</code>, <code>useEffect</code></li>
  <li>Event listeners (<code>onClick</code>, <code>onChange</code>, dll.)</li>
  <li>Browser-only APIs (<code>window</code>, <code>localStorage</code>, dll.)</li>
</ul>
<p>Kalau tidak butuh salah satu di atas, tetap pakai Server Component. Lebih ringan, lebih cepat, dan lebih SEO-friendly.</p>
        `.trim(),
    },
];

async function initSchema(pool) {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS posts (
            id SERIAL PRIMARY KEY,
            slug TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            excerpt TEXT NOT NULL DEFAULT '',
            content TEXT NOT NULL DEFAULT '',
            cover_image TEXT,
            tags TEXT[] NOT NULL DEFAULT '{}',
            status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
            read_time TEXT,
            published_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_posts_status_published
            ON posts (status, published_at DESC NULLS LAST, created_at DESC);

        CREATE TABLE IF NOT EXISTS blog_media (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            filename TEXT NOT NULL,
            mime_type TEXT NOT NULL,
            data BYTEA NOT NULL,
            size_bytes INTEGER NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS app_meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
    `);

    const seededCheck = await pool.query(
        `SELECT value FROM app_meta WHERE key = 'initial_posts_seeded'`
    );

    if (seededCheck.rowCount === 0) {
        const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM posts`);
        if (countRes.rows[0].total === 0) {
            for (const post of INITIAL_POSTS) {
                await pool.query(
                    `INSERT INTO posts (slug, title, excerpt, content, cover_image, tags, status, read_time, published_at)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                     ON CONFLICT (slug) DO NOTHING`,
                    [
                        post.slug,
                        post.title,
                        post.excerpt,
                        post.content,
                        post.cover_image,
                        post.tags,
                        post.status,
                        post.read_time,
                        post.published_at,
                    ]
                );
            }
        }
        await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('initial_posts_seeded', 'true')
             ON CONFLICT (key) DO NOTHING`
        );
    }
}

export async function ensureDbReady() {
    const pool = getPool();
    if (!globalForPg.__kayfoliosDbInitPromise) {
        globalForPg.__kayfoliosDbInitPromise = initSchema(pool).catch((err) => {
            globalForPg.__kayfoliosDbInitPromise = null;
            throw err;
        });
    }
    await globalForPg.__kayfoliosDbInitPromise;
    return pool;
}
