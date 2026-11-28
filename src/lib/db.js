import { Pool } from "pg";

const globalForPg = globalThis;

function getPool() {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not configured in environment variables.");
    }

    if (!globalForPg.__kayfoliosPool) {
        const isLocal =
            process.env.DATABASE_URL.includes("localhost") ||
            process.env.DATABASE_URL.includes("127.0.0.1");

        globalForPg.__kayfoliosPool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: isLocal ? false : { rejectUnauthorized: false },
            max: 3, // Lebih ramah serverless function Vercel
            idleTimeoutMillis: 10000,
            connectionTimeoutMillis: 10000,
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

const INITIAL_PROJECTS = [
    {
        name: "Foodbless App - Dicoding Capstone",
        description:
            "A web application that connects customers to restaurants and stores that have surplus unsold food.",
        technologies: ["NextJS", "ExpressJS", "MySQL", "RESTful API"],
        image: "/assets/FoodBless.png",
        url: "https://github.com/Foodbless-Dicoding",
        sort_order: 1,
        is_featured: true,
    },
    {
        name: "SIMBK SMKN 1 Purwakarta",
        description:
            "Web Application project to fulfill the final assignment for Microteaching course. Created with XP development stages.",
        technologies: ["Laravel", "MySQL"],
        image: "/assets/nepurs.jpg",
        url: "https://github.com/kayveex/NepurBKApp",
        sort_order: 2,
        is_featured: true,
    },
    {
        name: "TanyaLaraAja",
        description: "A Forum Website for Laravel Enthusiasts.",
        technologies: ["Laravel", "MySQL"],
        image: "/assets/tanyalara.jpg",
        url: "https://gitlab.com/kayveex/sanber47-kelompok7",
        sort_order: 3,
        is_featured: true,
    },
];

const INITIAL_SCHOOL_EVENTS = [
    {
        title: "[Placeholder] Hands-On Coding & Web Projects in the Computer Lab",
        category: "LabPractice",
        event_date: "Oct 2025",
        caption:
            "Students debugging together and presenting their very first websites in front of the class.",
        image: "",
        sort_order: 1,
        is_featured: true,
        is_published: true,
    },
    {
        title: "[Placeholder] School Festival, Classmeeting & Student Showcase",
        category: "SchoolEvent",
        event_date: "Dec 2025",
        caption:
            "Memories outside the classroom — joining school events, student tech showcases, and group photos with the whole cohort.",
        image: "",
        sort_order: 2,
        is_featured: true,
        is_published: true,
    },
    {
        title: "[Placeholder] Pre-Competition Briefing & Team Preparation",
        category: "Coaching",
        event_date: "Feb 2026",
        caption:
            "Intensive practice sessions, final pitch deck reviews, and team huddles before representing the school at competitions.",
        image: "",
        sort_order: 3,
        is_featured: true,
        is_published: true,
    },
];

const INITIAL_COMPETITION_WINS = [
    {
        award: "1st Place [Placeholder]",
        competition: "[Web Design / Programming Competition Name]",
        level: "City / Provincial Level",
        year: "2026",
        students: "[Student Team / Mentee Names]",
        summary:
            "[Placeholder] A short story about how the team built their project, the challenges faced before the deadline, and the excitement of winning on stage.",
        image: "",
        sort_order: 1,
        is_featured: true,
    },
    {
        award: "2nd Place [Placeholder]",
        competition: "[UI/UX or Tech Innovation Competition]",
        level: "National / Regional Level",
        year: "2025",
        students: "[Student Team / Mentee Names]",
        summary:
            "[Placeholder] Developed a digital prototype addressing real school community needs and presented the solution in front of the judging panel.",
        image: "",
        sort_order: 2,
        is_featured: true,
    },
    {
        award: "Finalist / Runner-Up [Placeholder]",
        competition: "[OSN-K / Student Informatics Olympiad]",
        level: "Regency / City Level",
        year: "2025",
        students: "[Mentored Student Name]",
        summary:
            "[Placeholder] After-school algorithmic problem-solving sessions with enthusiastic students sharpening their logic and competitive programming skills.",
        image: "",
        sort_order: 3,
        is_featured: true,
    },
];

const INITIAL_CERTIFICATES = [
    {
        title: "[Placeholder] Informatics Educator & Kurikulum Merdeka Workshop",
        issuer: "Kemendikbudristek / MGMP Informatika",
        issued_date: "Nov 2025",
        category: "Teaching",
        credential_id: "CERT-INF-2025-001",
        credential_url: "",
        description:
            "[Placeholder] Completed intensive training on project-based Informatics instruction, computational thinking, and AI literacy for high school classrooms.",
        image: "",
        sort_order: 1,
        is_featured: true,
    },
    {
        title: "[Placeholder] Full-Stack Web Development Certification",
        issuer: "Dicoding Indonesia",
        issued_date: "Aug 2024",
        category: "WebDev",
        credential_id: "DCD-WEB-2024-882",
        credential_url: "",
        description:
            "[Placeholder] Built production-ready web applications with React, Next.js, RESTful APIs, and relational databases.",
        image: "",
        sort_order: 2,
        is_featured: true,
    },
    {
        title: "[Placeholder] IT Competition Coach & Mentor Recognition",
        issuer: "Provincial Education Office",
        issued_date: "Feb 2026",
        category: "Coaching",
        credential_id: "COACH-2026-014",
        credential_url: "",
        description:
            "[Placeholder] Awarded for mentoring student teams to podium finishes in regional and national informatics & web design competitions.",
        image: "",
        sort_order: 3,
        is_featured: true,
    },
];

const INITIAL_HALL_OF_FAME = [
    {
        title: "[Placeholder] Sistem E-Voting OSIS Digital",
        student_name: "Rifqi Pratama",
        student_class: "XII RPL 1 · Angkatan 2025",
        student_avatar: "",
        student_github: "https://github.com",
        student_linkedin: "",
        student_instagram: "",
        category: "WebApp",
        origin_type: "ClassProject",
        award_badge: "Best Capstone XII",
        cover_image: "",
        summary:
            "[Placeholder] Aplikasi web pemilihan ketua OSIS real-time dengan sistem token unik per siswa dan rekapitulasi suara otomatis berbasis grafik.",
        teacher_note:
            "Salah satu proyek tugas akhir paling matang — arsitektur database-nya rapi dan berhasil diuji coba langsung oleh siswa di kelas.",
        tech_stack: ["Next.js", "Tailwind CSS", "Supabase"],
        demo_url: "",
        repo_url: "",
        sort_order: 1,
        is_featured: true,
        is_published: true,
    },
    {
        title: "[Placeholder] Nusantara Pixel Quest",
        student_name: "Nadia & Tim Ekskul Game",
        student_class: "XI RPL 2 · Angkatan 2025",
        student_avatar: "",
        student_github: "",
        student_linkedin: "",
        student_instagram: "",
        category: "GameDev",
        origin_type: "Extracurricular",
        award_badge: "Featured Showcase",
        cover_image: "",
        summary:
            "[Placeholder] Game platformer 2D bertema cerita rakyat Nusantara yang dibuat sebagai proyek kolaborasi ekstrakurikuler pemrograman game.",
        teacher_note:
            "Asset pixel art dan mekanik level-nya dibuat sendiri dari nol. Menunjukkan pemahaman logika state machine yang sangat baik.",
        tech_stack: ["Godot", "GDScript", "Aseprite"],
        demo_url: "",
        repo_url: "",
        sort_order: 2,
        is_featured: true,
        is_published: true,
    },
    {
        title: "[Placeholder] EduTrack: UI/UX Study Planner",
        student_name: "Salsa Aulia",
        student_class: "XI DKV / Informatika · 2025",
        student_avatar: "",
        student_github: "",
        student_linkedin: "",
        student_instagram: "",
        category: "UIUX",
        origin_type: "Personal",
        award_badge: "Top Design",
        cover_image: "",
        summary:
            "[Placeholder] Desain sistem dan prototipe interaktif aplikasi mobile untuk membantu siswa SMA mengatur jadwal belajar dan target ujian.",
        teacher_note:
            "Riset user flow-nya sangat detail dan konsistensi komponen di Figma sudah mendekati standar industri.",
        tech_stack: ["Figma", "Design System", "Prototyping"],
        demo_url: "",
        repo_url: "",
        sort_order: 3,
        is_featured: true,
        is_published: true,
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

        CREATE TABLE IF NOT EXISTS projects (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            technologies TEXT[] NOT NULL DEFAULT '{}',
            image TEXT NOT NULL DEFAULT '',
            url TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_featured BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_projects_featured_order
            ON projects (is_featured, sort_order ASC, id DESC);

        CREATE TABLE IF NOT EXISTS school_events (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'SchoolEvent',
            event_date TEXT NOT NULL DEFAULT '',
            caption TEXT NOT NULL DEFAULT '',
            image TEXT NOT NULL DEFAULT '',
            images TEXT[] NOT NULL DEFAULT '{}',
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_featured BOOLEAN NOT NULL DEFAULT true,
            is_published BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE school_events
            ADD COLUMN IF NOT EXISTS images TEXT[] NOT NULL DEFAULT '{}';

        UPDATE school_events
        SET images = ARRAY[image]
        WHERE COALESCE(image, '') <> ''
          AND cardinality(images) = 0;

        CREATE INDEX IF NOT EXISTS idx_school_events_order
            ON school_events (is_published, is_featured, sort_order ASC, id DESC);

        CREATE TABLE IF NOT EXISTS competition_wins (
            id SERIAL PRIMARY KEY,
            award TEXT NOT NULL,
            competition TEXT NOT NULL,
            level TEXT NOT NULL DEFAULT '',
            year TEXT NOT NULL DEFAULT '',
            students TEXT NOT NULL DEFAULT '',
            summary TEXT NOT NULL DEFAULT '',
            image TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_featured BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_competition_wins_order
            ON competition_wins (is_featured, sort_order ASC, id DESC);

        CREATE TABLE IF NOT EXISTS certificates (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            issuer TEXT NOT NULL DEFAULT '',
            issued_date TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT 'Certification',
            credential_id TEXT NOT NULL DEFAULT '',
            credential_url TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT '',
            image TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_featured BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_certificates_order
            ON certificates (is_featured, sort_order ASC, id DESC);

        CREATE TABLE IF NOT EXISTS student_hall_of_fame (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            student_name TEXT NOT NULL,
            student_class TEXT NOT NULL DEFAULT '',
            student_avatar TEXT NOT NULL DEFAULT '',
            student_github TEXT NOT NULL DEFAULT '',
            student_linkedin TEXT NOT NULL DEFAULT '',
            student_instagram TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT 'WebApp',
            origin_type TEXT NOT NULL DEFAULT 'ClassProject',
            award_badge TEXT NOT NULL DEFAULT '',
            cover_image TEXT NOT NULL DEFAULT '',
            summary TEXT NOT NULL DEFAULT '',
            teacher_note TEXT NOT NULL DEFAULT '',
            tech_stack TEXT[] NOT NULL DEFAULT '{}',
            demo_url TEXT NOT NULL DEFAULT '',
            repo_url TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 0,
            is_featured BOOLEAN NOT NULL DEFAULT true,
            is_published BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_hall_of_fame_order
            ON student_hall_of_fame (is_published, is_featured, sort_order ASC, id DESC);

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

    const projectsSeededCheck = await pool.query(
        `SELECT value FROM app_meta WHERE key = 'initial_projects_seeded'`
    );

    if (projectsSeededCheck.rowCount === 0) {
        const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM projects`);
        if (countRes.rows[0].total === 0) {
            for (const project of INITIAL_PROJECTS) {
                await pool.query(
                    `INSERT INTO projects (name, description, technologies, image, url, sort_order, is_featured)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [
                        project.name,
                        project.description,
                        project.technologies,
                        project.image,
                        project.url,
                        project.sort_order,
                        project.is_featured,
                    ]
                );
            }
        }
        await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('initial_projects_seeded', 'true')
             ON CONFLICT (key) DO NOTHING`
        );
    }

    const eventsSeededCheck = await pool.query(
        `SELECT value FROM app_meta WHERE key = 'initial_school_events_seeded'`
    );

    if (eventsSeededCheck.rowCount === 0) {
        const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM school_events`);
        if (countRes.rows[0].total === 0) {
            for (const event of INITIAL_SCHOOL_EVENTS) {
                await pool.query(
                    `INSERT INTO school_events (title, category, event_date, caption, image, sort_order, is_featured, is_published)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [
                        event.title,
                        event.category,
                        event.event_date,
                        event.caption,
                        event.image,
                        event.sort_order,
                        event.is_featured,
                        event.is_published,
                    ]
                );
            }
        }
        await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('initial_school_events_seeded', 'true')
             ON CONFLICT (key) DO NOTHING`
        );
    }

    const winsSeededCheck = await pool.query(
        `SELECT value FROM app_meta WHERE key = 'initial_competition_wins_seeded'`
    );

    if (winsSeededCheck.rowCount === 0) {
        const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM competition_wins`);
        if (countRes.rows[0].total === 0) {
            for (const win of INITIAL_COMPETITION_WINS) {
                await pool.query(
                    `INSERT INTO competition_wins (award, competition, level, year, students, summary, image, sort_order, is_featured)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                    [
                        win.award,
                        win.competition,
                        win.level,
                        win.year,
                        win.students,
                        win.summary,
                        win.image,
                        win.sort_order,
                        win.is_featured,
                    ]
                );
            }
        }
        await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('initial_competition_wins_seeded', 'true')
             ON CONFLICT (key) DO NOTHING`
        );
    }

    const certsSeededCheck = await pool.query(
        `SELECT value FROM app_meta WHERE key = 'initial_certificates_seeded'`
    );

    if (certsSeededCheck.rowCount === 0) {
        const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM certificates`);
        if (countRes.rows[0].total === 0) {
            for (const cert of INITIAL_CERTIFICATES) {
                await pool.query(
                    `INSERT INTO certificates (title, issuer, issued_date, category, credential_id, credential_url, description, image, sort_order, is_featured)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
                    [
                        cert.title,
                        cert.issuer,
                        cert.issued_date,
                        cert.category,
                        cert.credential_id,
                        cert.credential_url,
                        cert.description,
                        cert.image,
                        cert.sort_order,
                        cert.is_featured,
                    ]
                );
            }
        }
        await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('initial_certificates_seeded', 'true')
             ON CONFLICT (key) DO NOTHING`
        );
    }

    const hofSeededCheck = await pool.query(
        `SELECT value FROM app_meta WHERE key = 'initial_hall_of_fame_seeded'`
    );

    if (hofSeededCheck.rowCount === 0) {
        const countRes = await pool.query(
            `SELECT COUNT(*)::int AS total FROM student_hall_of_fame`
        );
        if (countRes.rows[0].total === 0) {
            for (const item of INITIAL_HALL_OF_FAME) {
                await pool.query(
                    `INSERT INTO student_hall_of_fame (
                        title, student_name, student_class, student_avatar,
                        student_github, student_linkedin, student_instagram,
                        category, origin_type, award_badge, cover_image,
                        summary, teacher_note, tech_stack, demo_url, repo_url,
                        sort_order, is_featured, is_published
                    )
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
                    [
                        item.title,
                        item.student_name,
                        item.student_class,
                        item.student_avatar,
                        item.student_github,
                        item.student_linkedin,
                        item.student_instagram,
                        item.category,
                        item.origin_type,
                        item.award_badge,
                        item.cover_image,
                        item.summary,
                        item.teacher_note,
                        item.tech_stack,
                        item.demo_url,
                        item.repo_url,
                        item.sort_order,
                        item.is_featured,
                        item.is_published,
                    ]
                );
            }
        }
        await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('initial_hall_of_fame_seeded', 'true')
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
