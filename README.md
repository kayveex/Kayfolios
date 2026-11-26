# 🚀 Kayfolios — Portfolio & Blog Platform

> Personal Portfolio & Full-Featured Blog Website for **Kornelius Rhesa, S.Pd.**  
> High School Informatics Teacher, IT Competition Coach & Web Developer.

---

## 📑 Table of Contents
1. [Overview & Tech Stack](#-overview--tech-stack)
2. [System Architecture](#-system-architecture)
3. [Project Structure](#-project-structure)
4. [Core Features & How They Work](#-core-features--how-they-work)
   - [1. Landing Page (Teaching & Portfolio)](#1-landing-page-teaching--portfolio)
   - [2. Blog System (PostgreSQL-Powered)](#2-blog-system-postgresql-powered)
   - [3. Blogger-Style Admin Dashboard](#3-blogger-style-admin-dashboard)
   - [4. Rich Text Editor (Tiptap WYSIWYG)](#4-rich-text-editor-tiptap-wysiwyg)
   - [5. Media Storage & Image Serving](#5-media-storage--image-serving)
   - [6. Authentication & Security](#6-authentication--security)
   - [7. Design System & Neubrutalism UI](#7-design-system--neubrutalism-ui)
5. [Database Schema & Data Flow](#-database-schema--data-flow)
6. [Environment Variables](#-environment-variables)
7. [Getting Started (Local Development)](#-getting-started-local-development)
8. [Production Build & Deployment](#-production-build--deployment)
9. [How to Customize Content](#-how-to-customize-content)

---

## 🌟 Overview & Tech Stack

**Kayfolios** is built with modern full-stack web technologies, engineered for fast load times, excellent typography, lightweight neubrutalism aesthetics, and a native content management experience (no reliance on local markdown files or external CMS subscriptions).

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | **Next.js 14** (App Router) | Server Components, dynamic API routes, optimized routing |
| **Language** | **JavaScript (ES Modules)** | Clean, modern JavaScript runtime |
| **Styling** | **Tailwind CSS + Typography** | Neubrutalism design, custom color palette, code blocks |
| **Database** | **PostgreSQL (Supabase)** | Persistent storage for articles, metadata, and media |
| **DB Client** | **`pg` (node-postgres)** | Native connection pooling with SSL handling |
| **Editor** | **Tiptap (ProseMirror)** | Visual WYSIWYG + HTML code editor with image upload |
| **Icons** | **@phosphor-icons/react** | Clean, cohesive icon set throughout the app |
| **Security** | **HMAC-SHA256 + HttpOnly Cookies** | Secure admin session management |

---

## 📐 System Architecture

```mermaid
flowchart TD
    subgraph Client["Browser / Client"]
        Visitor["Public Visitor<br/>(Home / Blog)"]
        AdminUser["Admin / Teacher<br/>(/admin)"]
    end

    subgraph NextServer["Next.js 14 Server (App Router)"]
        subgraph PublicPages["Public Pages (Server Components)"]
            Home["/ (Home Page)"]
            BlogIndex["/blog (Post List & Filters)"]
            BlogPost["/blog/[slug] (Article Detail & TOC)"]
        end

        subgraph AdminPages["Admin Area (Auth-Guarded)"]
            AdminLogin["/admin/login"]
            AdminDash["/admin (Blogger-Style List)"]
            AdminEditor["/admin/posts/new & edit"]
        end

        subgraph APIRoutes["API Routes"]
            AuthAPI["/api/admin/login & logout"]
            PostsAPI["/api/admin/posts & [id]"]
            UploadAPI["/api/admin/upload"]
            MediaAPI["/api/media/[id] (Image Server)"]
        end

        subgraph LibLayers["Core Library Layers"]
            AuthLib["src/lib/auth.js<br/>(HMAC-SHA256 Token)"]
            DBLib["src/lib/db.js<br/>(Pool & Auto-Migrations)"]
            PostsLib["src/lib/posts.js<br/>(Queries & HTML Processing)"]
        end
    end

    subgraph Database["PostgreSQL (Supabase)"]
        TablePosts[("posts<br/>Articles, Slugs, Status")]
        TableMedia[("blog_media<br/>BYTEA Images & Mime")]
        TableMeta[("app_meta<br/>DB Init Status")]
    end

    Visitor --> Home & BlogIndex & BlogPost
    AdminUser --> AdminLogin & AdminDash & AdminEditor

    Home & BlogIndex & BlogPost --> PostsLib
    AdminDash & AdminEditor --> APIRoutes
    AdminLogin --> AuthAPI

    AuthAPI --> AuthLib
    PostsAPI --> PostsLib & AuthLib
    UploadAPI --> AuthLib & DBLib
    MediaAPI --> DBLib

    PostsLib --> DBLib
    DBLib --> TablePosts & TableMedia & TableMeta
```

---

## 📁 Project Structure

```
Kayfolios/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── login/page.jsx              # Admin login page
│   │   │   ├── posts/
│   │   │   │   ├── new/page.jsx            # Create post page
│   │   │   │   └── [id]/edit/page.jsx      # Edit post page
│   │   │   └── page.jsx                    # Admin dashboard (post list & management)
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   ├── login/route.js          # Auth login endpoint (issues session cookie)
│   │   │   │   ├── logout/route.js         # Auth logout endpoint (clears cookie)
│   │   │   │   ├── posts/
│   │   │   │   │   ├── [id]/route.js       # GET, PATCH, DELETE single post
│   │   │   │   │   └── route.js            # GET, POST posts
│   │   │   │   └── upload/route.js         # Image upload to PostgreSQL BYTEA
│   │   │   └── media/
│   │   │       └── [id]/route.js           # Serves uploaded images from DB with cache headers
│   │   ├── blog/
│   │   │   ├── [slug]/page.jsx             # Public article page (TOC, content, adjacent posts)
│   │   │   └── page.jsx                    # Public blog directory (search & tags)
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx      # Blogger-style admin UI (status, filters, actions)
│   │   │   │   ├── PostEditor.jsx          # Full editing interface with sidebar settings
│   │   │   │   └── TiptapEditor.jsx        # Rich text WYSIWYG toolbar + HTML toggle
│   │   │   ├── small/
│   │   │   │   ├── blogcard.jsx            # Card component for blog listings
│   │   │   │   ├── blogheader.jsx          # Blog banner header with navigation
│   │   │   │   ├── footer.jsx              # Global footer with social links & bio
│   │   │   │   ├── projectcard.jsx         # Project showcase card
│   │   │   │   └── title.jsx               # Section header with stylized hash decor
│   │   │   ├── bloglist.jsx                # Filterable blog list with tag pills & search
│   │   │   ├── contactsection.jsx          # Contact info & social links
│   │   │   ├── herosection.jsx             # Hero with avatar, badges & typewriter
│   │   │   ├── latestpostssection.jsx      # Home section displaying latest 3 articles
│   │   │   ├── momentssection.jsx          # School events & community activities gallery
│   │   │   ├── navbar.jsx                  # Responsive navigation bar
│   │   │   ├── projectsection.jsx          # Software & web engineering projects
│   │   │   ├── quotessection.jsx           # Inspiring programming quote block
│   │   │   ├── skillsection.jsx            # Technical & teaching skill tags
│   │   │   └── teachingsection.jsx         # Teaching experience & student competition achievements
│   │   ├── globals.css                     # Global styles, scrollbar, neubrutalism prose rules
│   │   ├── layout.jsx                      # Root layout, Fira Code font, metadata
│   │   └── page.jsx                        # Home landing page (force-dynamic)
│   ├── data/
│   │   ├── homeContent.js                  # Data source for teaching, achievements, and moments
│   │   └── projects.json                   # Portfolio projects data
│   └── lib/
│       ├── auth.js                         # HMAC session creation, verification & cookies
│       ├── db.js                           # Postgres pool, table schemas & auto-seeding
│       └── posts.js                        # Article queries, slug generation, TOC parser
├── .env.example                            # Template for environment variables
├── .env.local                              # Private local secrets (DB, password, secret)
├── next.config.mjs                         # Next.js config (unoptimized images for DB media)
├── tailwind.config.js                      # Custom colors (#282C33, #FFA841), shadow utilities
└── package.json                            # Project scripts & dependencies
```

---

## ⚙️ Core Features & How They Work

### 1. Landing Page (Teaching & Portfolio)
- **Role Alignment**: Highlights Kornelius's role as a High School Informatics Teacher, Web Developer, and IT Competition Coach.
- **Section Order**:
  1. `Hero`: Animated typewriter tagline, quick bio, current teaching status indicator, and call-to-actions.
  2. `Quotes`: Minimalist programming quote banner.
  3. `Teaching & Mentorship`: Displays teaching timeline, subjects taught (Algorithms, Web Dev, Computational Thinking), and competition awards won with students (e.g., National Informatics Olympiad, Web Design Competitions).
  4. `School Moments`: Photo gallery placeholders highlighting classroom collaboration, coding clubs, and school events.
  5. `Projects`: Web development portfolio loaded server-side.
  6. `Latest Articles`: Live feed of the top 3 latest published articles from the database.
  7. `Skills`: Divided into Frontend, Backend, Tools, and **Teaching & Curriculum**.
  8. `Contact`: Collaboration opportunities for technology education, workshops, and development.
- **Data Customization**: Teaching and moments content are decoupled into `src/data/homeContent.js` for quick updates without editing JSX components.

### 2. Blog System (PostgreSQL-Powered)
- **Database Backed**: No static Markdown files required for new content. All articles are read in real-time from PostgreSQL via `src/lib/posts.js`.
- **Automatic HTML Processing**:
  - `processArticleHtml()` analyzes heading tags (`<h2>`, `<h3>`), assigns unique anchor IDs, and auto-generates a structured Table of Contents (TOC).
  - External links are augmented with `target="_blank"` and `rel="noopener noreferrer"` for security.
- **Reading Time**: Automatically computed based on total words (`~200 words/minute`).
- **Adjacent Navigation**: Every post automatically fetches the previous and next published articles for continuous reading.
- **Categorization**: Articles support custom tag arrays, filterable in `/blog`.

### 3. Blogger-Style Admin Dashboard
Access via `/admin` (guarded by session authentication):
- **Overview Stats**: Quick counters for Total Posts, Published Posts, and Drafts.
- **Search & Filters**: Search by title/excerpt in real-time; filter by `All`, `Published`, or `Draft`.
- **Quick Status Toggle**: Flip an article between Published and Draft with one click.
- **Direct Actions**: Quick links to Edit, View live post, or Delete (with confirmation modal).

### 4. Rich Text Editor (Tiptap WYSIWYG)
Located at `/admin/posts/new` and `/admin/posts/[id]/edit`:
- **Dual Editing Modes**:
  - **Visual Mode**: Full WYSIWYG powered by Tiptap (`@tiptap/react`).
  - **HTML Source Mode**: Inspect and directly edit the raw HTML payload with live sync.
- **Toolbar Capabilities**:
  - Formatting: Headings (H2, H3), Bold, Italic, Underline, Strikethrough, Inline Code.
  - Blocks: Bullet Lists, Ordered Lists, Blockquotes, Code Blocks, Horizontal Rules.
  - Media & Links: Link insertion/removal, Image insertion via URL, and **Direct File Upload**.
- **Settings Sidebar**:
  - Status toggle (`published` vs `draft`).
  - Custom URL Slug (with auto-generator from Title).
  - Comma-separated Tags.
  - Cover Image upload or URL with instant preview.
  - Custom Excerpt / Summary.
  - Custom Published Date picker.
  - Preview Mode to see the rendered article before saving.

### 5. Media Storage & Image Serving
To eliminate external S3/Cloudinary setup complexities, Kayfolios features a built-in media engine:
1. **Upload API (`/api/admin/upload`)**:
   - Accepts image files (PNG, JPEG, WebP, GIF) up to 4MB via `FormData`.
   - Converts the file into a Node.js binary Buffer.
   - Inserts into the `blog_media` PostgreSQL table (`data BYTEA`, `mime_type`, `filename`, `size_bytes`).
   - Returns a permanent relative URL: `/api/media/<uuid>`.
2. **Serving API (`/api/media/[id]`)**:
   - Queries `blog_media` by UUID.
   - Returns binary data with appropriate `Content-Type` and long-term caching headers (`Cache-Control: public, max-age=31536000, immutable`).

### 6. Authentication & Security
- **No Heavy Auth Frameworks**: Uses lightweight, self-contained HMAC-SHA256 sessions implemented in `src/lib/auth.js`.
- **How It Works**:
  1. The user inputs the admin password on `/admin/login`.
  2. The server compares the password with `ADMIN_PASSWORD` using `crypto.timingSafeEqual` to prevent timing attacks.
  3. If valid, an HMAC-SHA256 signature is created using `ADMIN_SESSION_SECRET` with a 7-day timestamp payload.
  4. The token is stored in an `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookie named `kayfolios_admin_session`.
  5. All admin API routes (`/api/admin/*`) and pages check this cookie before executing any database write operations.
- **Logout**: Clears the cookie with `maxAge: 0`.

### 7. Design System & Neubrutalism UI
- **Color Palette**:
  - Background: `#282C33` (Deep Charcoal)
  - Surface: `#21252B` (Card & Sidebar background)
  - Dark Surface: `#1B1E23` (Table headers, inset boxes)
  - Primary Accent: `#FFA841` (Vibrant Neubrutalism Yellow)
  - White Accents: `#FFFFFF` and `#ABB2BF`
  - Borders: `#ABB2BF/20` and solid borders for brutalist elements
- **Neubrutalism Accents**: Hard drop shadows without blur (`box-shadow: 4px 4px 0px #FFA841` and `3px 3px 0px #1B1E23`), sharp corners with subtle rounding (`rounded-lg`), bold borders, and responsive hover-lift transitions.
- **Typography**: Complete styling for code blocks, tables, blockquotes, and lists via `.prose-kayfolios` in `globals.css`.

---

## 🗄 Database Schema & Data Flow

When the server starts or connects to the database, `src/lib/db.js` automatically runs an `initDb()` migration that creates required tables if they don't already exist.

```sql
-- 1. Articles & Blog Posts
CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    excerpt TEXT,
    content TEXT NOT NULL,
    cover_image TEXT,
    published BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    read_time VARCHAR(50)
);

-- 2. Binary Media Storage
CREATE TABLE IF NOT EXISTS blog_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes INTEGER NOT NULL,
    data BYTEA NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Application Metadata
CREATE TABLE IF NOT EXISTS app_meta (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Data Seeding
If the `posts` table is empty on first boot, `initDb()` seeds 2 starter articles (introducing the blog and Next.js App Router guide) and marks `seeds_applied = true` in `app_meta`.

---

## 🔑 Environment Variables

Create a file named `.env.local` in the project root:

```env
# 1. PostgreSQL Database Connection (Supabase or any PostgreSQL 14+ instance)
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@[YOUR-HOST]:5432/postgres"

# 2. Admin Dashboard Password
ADMIN_PASSWORD="your-strong-admin-password"

# 3. Secret Key for HMAC-SHA256 Session Signing (Use 32+ random characters)
ADMIN_SESSION_SECRET="kayfolios-super-secret-key-change-this-in-production-12345678"
```

> ⚠️ **Note**: `.env.local` is already listed in `.gitignore` and must never be committed to public repositories.

---

## 💻 Getting Started (Local Development)

### 1. Prerequisites
- **Node.js**: v18.17.0 or newer
- **npm**: v9.0.0 or newer
- A running PostgreSQL database (e.g. Supabase, Neon, or local PostgreSQL)

### 2. Installation
```bash
# Clone the repository
git clone <repository-url>
cd Kayfolios

# Install dependencies
npm install
```

### 3. Setup Environment
Copy `.env.example` to `.env.local` and fill in your database credentials and admin password:
```bash
cp .env.example .env.local
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser:
- Public Home: `http://localhost:3000`
- Public Blog: `http://localhost:3000/blog`
- Admin Dashboard: `http://localhost:3000/admin` (Log in with your `ADMIN_PASSWORD`)

---

## 🚢 Production Build & Deployment

### Build Verification
Before deploying, verify that the project compiles cleanly:
```bash
npm run build
```
A successful build generates static assets and server route handlers in `.next/`.

### Deploying to Vercel
1. Push your repository to GitHub / GitLab.
2. Import the project into **Vercel**.
3. In the Vercel project settings, go to **Environment Variables** and add:
   - `DATABASE_URL`
   - `ADMIN_PASSWORD`
   - `ADMIN_SESSION_SECRET`
4. Click **Deploy**. Vercel will automatically build and run the Next.js App Router application.

> 💡 **Tip for Supabase**: In `src/lib/db.js`, the connection pool enables `ssl: { rejectUnauthorized: false }`, ensuring smooth connection with Supabase's transaction poolers and direct instances on serverless runtimes.

---

## ✍️ How to Customize Content

### 1. Writing or Editing Blog Articles
1. Navigate to `/admin` on your deployed site or localhost.
2. Sign in using your `ADMIN_PASSWORD`.
3. Click **"+ New Post"**.
4. Type your article in the visual editor, insert images or code blocks, configure the slug, cover image, and tags in the right sidebar.
5. Choose **"Publish"** to go live immediately, or **"Save as Draft"** to finish later.

### 2. Updating Teaching & Experience Data
Edit `src/data/homeContent.js`:
- `TEACHING_EXPERIENCES`: Update your school name, subjects, active years, and descriptions.
- `COMPETITION_ACHIEVEMENTS`: Update student competition wins, medals, and coach titles.
- `SCHOOL_MOMENTS`: Add or replace school event photos, descriptions, and categories.

### 3. Updating Projects
Edit `src/data/projects.json` to modify the showcase cards on the home page.

### 4. Changing Theme Colors
Adjust color definitions in `tailwind.config.js`:
```javascript
colors: {
  background: "#282C33",
  surface: "#21252B",
  surfaceDark: "#1B1E23",
  primaryYellow: "#FFA841",
  primaryWhite: "#FFFFFF",
  secondaryWhite: "#ABB2BF",
}
```

---

## 📄 License & Credits
- Designed & Developed by **Kornelius Rhesa, S.Pd.**
- Built with **Next.js**, **Tailwind CSS**, and **Tiptap**.
