"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowSquareOut,
    Article,
    Calendar,
    Camera,
    Certificate,
    FolderSimple,
    MagnifyingGlass,
    NotePencil,
    Plus,
    RocketLaunch,
    SignOut,
    Trash,
    Trophy,
    Wrench,
} from "@phosphor-icons/react";
import ProjectsManager from "./ProjectsManager";
import SchoolEventsManager from "./SchoolEventsManager";
import CompetitionsManager from "./CompetitionsManager";
import CertificatesManager from "./CertificatesManager";
import HallOfFameManager from "./HallOfFameManager";

const AdminDashboard = ({
    initialPosts,
    initialProjects = [],
    initialSchoolEvents = [],
    initialCompetitionWins = [],
    initialCertificates = [],
    initialHallOfFame = [],
    initialMaintenance = { enabled: false, message: "" },
}) => {
    const router = useRouter();
    const [activeSection, setActiveSection] = useState("posts"); // 'posts' | 'projects' | 'events' | 'wins' | 'certs' | 'hallOfFame'
    const [posts, setPosts] = useState(initialPosts);
    const [projects, setProjects] = useState(initialProjects);
    const [schoolEvents, setSchoolEvents] = useState(initialSchoolEvents);
    const [competitionWins, setCompetitionWins] = useState(initialCompetitionWins);
    const [certificates, setCertificates] = useState(initialCertificates);
    const [hallOfFame, setHallOfFame] = useState(initialHallOfFame);
    const [maintenanceEnabled, setMaintenanceEnabled] = useState(
        Boolean(initialMaintenance?.enabled)
    );
    const [maintenanceMessage, setMaintenanceMessage] = useState(
        initialMaintenance?.message || ""
    );
    const [maintenanceBusy, setMaintenanceBusy] = useState(false);
    const [maintenanceSaved, setMaintenanceSaved] = useState(false);
    const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'published' | 'draft'
    const [searchQuery, setSearchQuery] = useState("");
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const stats = useMemo(() => {
        const published = posts.filter((p) => p.status === "published").length;
        const draft = posts.filter((p) => p.status === "draft").length;
        return { total: posts.length, published, draft };
    }, [posts]);

    const filteredPosts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return posts.filter((post) => {
            if (filterStatus !== "all" && post.status !== filterStatus) return false;
            if (!q) return true;
            return (
                post.title.toLowerCase().includes(q) ||
                post.slug.toLowerCase().includes(q) ||
                post.tags.some((t) => t.toLowerCase().includes(q))
            );
        });
    }, [posts, filterStatus, searchQuery]);

    const handleToggleStatus = async (post) => {
        const nextStatus = post.status === "published" ? "draft" : "published";
        setBusyId(post.id);

        try {
            const res = await fetch(`/api/admin/posts/${post.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus }),
            });
            if (res.ok) {
                const { post: updated } = await res.json();
                setPosts((prev) =>
                    prev.map((p) =>
                        p.id === post.id
                            ? { ...p, status: updated.status, publishedAt: updated.publishedAt }
                            : p
                    )
                );
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id) => {
        setBusyId(id);
        try {
            const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
            if (res.ok) {
                setPosts((prev) => prev.filter((p) => p.id !== id));
                setConfirmDeleteId(null);
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    const handleLogout = async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
    };

    const handleToggleMaintenance = async () => {
        setMaintenanceBusy(true);
        setMaintenanceSaved(false);
        try {
            const res = await fetch("/api/admin/maintenance", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ enabled: !maintenanceEnabled }),
            });
            if (res.ok) {
                const data = await res.json();
                setMaintenanceEnabled(Boolean(data.enabled));
                setMaintenanceMessage(data.message || "");
                router.refresh();
            }
        } finally {
            setMaintenanceBusy(false);
        }
    };

    const handleSaveMaintenanceMessage = async (e) => {
        e.preventDefault();
        setMaintenanceBusy(true);
        setMaintenanceSaved(false);
        try {
            const res = await fetch("/api/admin/maintenance", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: maintenanceMessage }),
            });
            if (res.ok) {
                const data = await res.json();
                setMaintenanceMessage(data.message || "");
                setMaintenanceSaved(true);
                router.refresh();
            }
        } finally {
            setMaintenanceBusy(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {maintenanceEnabled && (
                <div className="bg-red-600 text-white px-6 py-2 text-xs font-semibold border-b-2 border-red-400">
                    <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2">
                            <Wrench size={15} weight="bold" />
                            Maintenance Mode is ACTIVE — Public visitors currently see the
                            maintenance page.
                        </span>
                        <button
                            type="button"
                            disabled={maintenanceBusy}
                            onClick={handleToggleMaintenance}
                            className="px-2.5 py-1 bg-background text-primaryWhite border border-white/40 hover:border-primaryYellow text-[11px] font-bold"
                        >
                            Turn Off Now
                        </button>
                    </div>
                </div>
            )}
            {/* Top Header */}
            <header className="sticky top-0 z-30 bg-surface border-b-2 border-primaryYellow px-6 py-3.5">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="bg-primaryYellow text-background font-bold text-xs px-2.5 py-1 uppercase tracking-wider">
                            Blogger Studio
                        </span>
                        <h1 className="text-primaryWhite font-bold text-base sm:text-lg">
                            Kayfolios Admin
                        </h1>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/blog"
                            target="_blank"
                            className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border-2 border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                        >
                            <span>View Blog</span>
                            <ArrowSquareOut size={14} />
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border-2 border-primaryWhite/40 text-secondaryWhite hover:border-red-400 hover:text-red-300 inline-flex items-center gap-1.5"
                        >
                            <SignOut size={14} />
                            <span className="hidden sm:inline">Sign Out</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-8 items-start">
                {/* Blogger-style Left Sidebar */}
                <aside className="flex flex-col gap-4">
                    {/* Section Switcher */}
                    <div className="bg-surface border-2 border-primaryWhite/40 p-1.5 grid grid-cols-2 gap-1">
                        <button
                            type="button"
                            onClick={() => setActiveSection("posts")}
                            className={`py-2 px-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                                activeSection === "posts"
                                    ? "bg-primaryYellow text-background"
                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                            }`}
                        >
                            <Article size={14} />
                            Posts
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveSection("projects")}
                            className={`py-2 px-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                                activeSection === "projects"
                                    ? "bg-primaryYellow text-background"
                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                            }`}
                        >
                            <FolderSimple size={14} />
                            Projects
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveSection("events")}
                            className={`py-2 px-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                                activeSection === "events"
                                    ? "bg-primaryYellow text-background"
                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                            }`}
                        >
                            <Camera size={14} />
                            Events
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveSection("wins")}
                            className={`py-2 px-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                                activeSection === "wins"
                                    ? "bg-primaryYellow text-background"
                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                            }`}
                        >
                            <Trophy size={14} />
                            Wins
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveSection("certs")}
                            className={`py-2 px-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                                activeSection === "certs"
                                    ? "bg-primaryYellow text-background"
                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                            }`}
                        >
                            <Certificate size={14} />
                            Certs
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveSection("hallOfFame")}
                            className={`py-2 px-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                                activeSection === "hallOfFame"
                                    ? "bg-primaryYellow text-background"
                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                            }`}
                        >
                            <RocketLaunch size={14} />
                            Hall of Fame
                        </button>
                    </div>

                    {activeSection === "posts" ? (
                        <>
                            <Link
                                href="/admin/posts/new"
                                className="w-full py-3 px-4 bg-primaryYellow text-background font-bold text-sm border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150 inline-flex items-center justify-center gap-2"
                            >
                                <Plus size={18} weight="bold" />
                                New Post
                            </Link>

                            <nav className="bg-surface border-2 border-primaryWhite/40 p-2 flex flex-col gap-1">
                                {[
                                    { key: "all", label: "All Posts", count: stats.total },
                                    { key: "published", label: "Published", count: stats.published },
                                    { key: "draft", label: "Drafts", count: stats.draft },
                                ].map((tab) => {
                                    const active = filterStatus === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => setFilterStatus(tab.key)}
                                            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors ${
                                                active
                                                    ? "bg-primaryYellow text-background"
                                                    : "text-secondaryWhite hover:text-primaryWhite hover:bg-surfaceDark"
                                            }`}
                                        >
                                            <span className="inline-flex items-center gap-2">
                                                <Article size={15} />
                                                {tab.label}
                                            </span>
                                            <span
                                                className={`px-1.5 py-0.5 text-[11px] ${
                                                    active
                                                        ? "bg-background text-primaryYellow"
                                                        : "bg-surfaceDark"
                                                }`}
                                            >
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </nav>
                        </>
                    ) : activeSection === "projects" ? (
                        <div className="bg-surface border-2 border-primaryWhite/40 p-3.5 text-xs space-y-2">
                            <p className="text-primaryWhite font-bold flex items-center gap-2">
                                <FolderSimple size={15} className="text-primaryYellow" />
                                Top Projects
                            </p>
                            <p className="text-[11px] text-secondaryWhite leading-relaxed">
                                Manage projects displayed on your home page. Total:{" "}
                                <strong className="text-primaryWhite">{projects.length}</strong>{" "}
                                ({projects.filter((p) => p.isFeatured).length} visible).
                            </p>
                        </div>
                    ) : activeSection === "events" ? (
                        <div className="bg-surface border-2 border-primaryWhite/40 p-3.5 text-xs space-y-2">
                            <p className="text-primaryWhite font-bold flex items-center gap-2">
                                <Camera size={15} className="text-primaryYellow" />
                                School Events
                            </p>
                            <p className="text-[11px] text-secondaryWhite leading-relaxed">
                                Manage moments displayed on Home &amp;{" "}
                                <Link
                                    href="/school-events"
                                    target="_blank"
                                    className="text-primaryYellow underline"
                                >
                                    /school-events
                                </Link>
                                . Total:{" "}
                                <strong className="text-primaryWhite">
                                    {schoolEvents.length}
                                </strong>{" "}
                                ({schoolEvents.filter((e) => e.isPublished).length} published).
                            </p>
                        </div>
                    ) : activeSection === "wins" ? (
                        <div className="bg-surface border-2 border-primaryWhite/40 p-3.5 text-xs space-y-2">
                            <p className="text-primaryWhite font-bold flex items-center gap-2">
                                <Trophy size={15} className="text-primaryYellow" />
                                Competition Wins
                            </p>
                            <p className="text-[11px] text-secondaryWhite leading-relaxed">
                                Manage Student IT Competition Wins on your home page. Total:{" "}
                                <strong className="text-primaryWhite">
                                    {competitionWins.length}
                                </strong>{" "}
                                ({competitionWins.filter((w) => w.isFeatured).length} visible).
                            </p>
                        </div>
                    ) : activeSection === "hallOfFame" ? (
                        <div className="bg-surface border-2 border-primaryWhite/40 p-3.5 text-xs space-y-2">
                            <p className="text-primaryWhite font-bold flex items-center gap-2">
                                <RocketLaunch size={15} className="text-primaryYellow" />
                                Student Hall of Fame
                            </p>
                            <p className="text-[11px] text-secondaryWhite leading-relaxed">
                                Curate top student products &amp; projects shown on Home &amp;{" "}
                                <Link
                                    href="/hall-of-fame"
                                    target="_blank"
                                    className="text-primaryYellow underline"
                                >
                                    /hall-of-fame
                                </Link>
                                . Total:{" "}
                                <strong className="text-primaryWhite">
                                    {hallOfFame.length}
                                </strong>{" "}
                                ({hallOfFame.filter((h) => h.isPublished).length} visible).
                            </p>
                        </div>
                    ) : (
                        <div className="bg-surface border-2 border-primaryWhite/40 p-3.5 text-xs space-y-2">
                            <p className="text-primaryWhite font-bold flex items-center gap-2">
                                <Certificate size={15} className="text-primaryYellow" />
                                Certificates
                            </p>
                            <p className="text-[11px] text-secondaryWhite leading-relaxed">
                                Manage certificates displayed on Home &amp;{" "}
                                <Link
                                    href="/certificates"
                                    target="_blank"
                                    className="text-primaryYellow underline"
                                >
                                    /certificates
                                </Link>
                                . Total:{" "}
                                <strong className="text-primaryWhite">
                                    {certificates.length}
                                </strong>{" "}
                                ({certificates.filter((c) => c.isFeatured).length} visible).
                            </p>
                        </div>
                    )}

                    <div className="bg-surface border-2 border-primaryWhite/25 p-4 text-xs text-secondaryWhite space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-primaryWhite font-bold inline-flex items-center gap-1.5">
                                <Wrench size={14} className="text-primaryYellow" />
                                Maintenance Mode
                            </p>
                            <span
                                className={`text-[10px] font-bold uppercase px-1.5 py-0.5 border ${
                                    maintenanceEnabled
                                        ? "bg-red-600 text-white border-red-400"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30"
                                }`}
                            >
                                {maintenanceEnabled ? "ON" : "OFF"}
                            </span>
                        </div>

                        <button
                            type="button"
                            disabled={maintenanceBusy}
                            onClick={handleToggleMaintenance}
                            className={`w-full py-2 px-3 text-xs font-bold border-2 transition-colors disabled:opacity-50 ${
                                maintenanceEnabled
                                    ? "bg-red-600 text-white border-red-500 hover:bg-red-700"
                                    : "bg-surfaceDark text-primaryYellow border-primaryYellow hover:bg-primaryYellow hover:text-background"
                            }`}
                        >
                            {maintenanceEnabled
                                ? "Disable Maintenance Mode"
                                : "Enable Maintenance Mode"}
                        </button>

                        <form
                            onSubmit={handleSaveMaintenanceMessage}
                            className="flex flex-col gap-2 pt-1 border-t border-primaryWhite/15"
                        >
                            <label className="text-[11px] text-secondaryWhite">
                                Maintenance Message
                            </label>
                            <textarea
                                rows={2}
                                value={maintenanceMessage}
                                onChange={(e) => {
                                    setMaintenanceMessage(e.target.value);
                                    setMaintenanceSaved(false);
                                }}
                                placeholder="We are currently performing scheduled updates..."
                                className="w-full bg-surfaceDark text-primaryWhite text-[11px] p-2 border border-primaryWhite/25 focus:border-primaryYellow focus:outline-none resize-y"
                            />
                            <div className="flex items-center justify-between gap-2">
                                <button
                                    type="submit"
                                    disabled={maintenanceBusy}
                                    className="px-2.5 py-1 text-[11px] font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-50"
                                >
                                    Save Message
                                </button>
                                {maintenanceSaved && (
                                    <span className="text-[10px] text-primaryYellow">
                                        Saved!
                                    </span>
                                )}
                            </div>
                        </form>
                    </div>

                    <div className="bg-surface border-2 border-primaryWhite/25 p-4 text-xs text-secondaryWhite space-y-1.5">
                        <p className="text-primaryWhite font-bold">Database Connected</p>
                        <p className="text-[11px] leading-relaxed">
                            Posts, projects, events, wins, certificates, and uploaded images
                            are stored in Supabase PostgreSQL and go live immediately.
                        </p>
                    </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex flex-col gap-5">
                    {activeSection === "projects" ? (
                        <ProjectsManager projects={projects} setProjects={setProjects} />
                    ) : activeSection === "events" ? (
                        <SchoolEventsManager
                            events={schoolEvents}
                            setEvents={setSchoolEvents}
                        />
                    ) : activeSection === "wins" ? (
                        <CompetitionsManager
                            wins={competitionWins}
                            setWins={setCompetitionWins}
                        />
                    ) : activeSection === "certs" ? (
                        <CertificatesManager
                            certificates={certificates}
                            setCertificates={setCertificates}
                        />
                    ) : activeSection === "hallOfFame" ? (
                        <HallOfFameManager
                            items={hallOfFame}
                            setItems={setHallOfFame}
                        />
                    ) : (
                        <>
                    {/* Search Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-surface border-2 border-primaryWhite/30 p-3.5">
                        <div className="relative flex-1">
                            <MagnifyingGlass
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-primaryYellow"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search posts by title, slug, or tag..."
                                className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </div>
                        <span className="text-xs text-secondaryWhite shrink-0">
                            {filteredPosts.length} {filteredPosts.length === 1 ? "post" : "posts"}
                        </span>
                    </div>

                    {/* Posts Rows */}
                    {filteredPosts.length === 0 ? (
                        <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                            <p className="text-primaryWhite text-sm font-semibold">
                                No posts in this category yet.
                            </p>
                            <Link
                                href="/admin/posts/new"
                                className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                            >
                                + Write First Post
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {filteredPosts.map((post) => (
                                <article
                                    key={post.id}
                                    className="bg-surface border-2 border-primaryWhite/60 hover:border-primaryYellow p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
                                >
                                    <div className="flex items-start gap-4 min-w-0 flex-1">
                                        {post.coverImage ? (
                                            <img
                                                src={post.coverImage}
                                                alt={post.title}
                                                className="w-16 h-16 object-cover border border-primaryWhite/40 shrink-0 hidden sm:block"
                                            />
                                        ) : (
                                            <div className="w-16 h-16 bg-surfaceDark border border-primaryWhite/20 shrink-0 hidden sm:flex items-center justify-center text-primaryYellow font-bold text-xs">
                                                POST
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <span
                                                    className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${
                                                        post.status === "published"
                                                            ? "bg-primaryYellow text-background border-primaryYellow"
                                                            : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30"
                                                    }`}
                                                >
                                                    {post.status === "published" ? "Published" : "Draft"}
                                                </span>
                                                <span className="text-[11px] text-secondaryWhite inline-flex items-center gap-1">
                                                    <Calendar size={12} className="text-primaryYellow" />
                                                    {post.date
                                                        ? new Date(post.date).toLocaleDateString("en-US", {
                                                              month: "short",
                                                              day: "numeric",
                                                              year: "numeric",
                                                          })
                                                        : "-"}
                                                </span>
                                            </div>

                                            <Link
                                                href={`/admin/posts/${post.id}/edit`}
                                                className="text-primaryWhite font-bold text-sm sm:text-base hover:text-primaryYellow transition-colors line-clamp-1"
                                            >
                                                {post.title}
                                            </Link>

                                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                                <span className="text-[11px] text-secondaryWhite/80">
                                                    /blog/{post.slug}
                                                </span>
                                                {post.tags.map((t) => (
                                                    <span
                                                        key={t}
                                                        className="text-[10px] text-primaryYellow bg-surfaceDark px-1.5 py-0.5 border border-primaryYellow/40"
                                                    >
                                                        #{t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Row Actions */}
                                    <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                                        <Link
                                            href={`/admin/posts/${post.id}/edit`}
                                            className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                        >
                                            <NotePencil size={14} />
                                            Edit
                                        </Link>

                                        <button
                                            type="button"
                                            disabled={busyId === post.id}
                                            onClick={() => handleToggleStatus(post)}
                                            className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-50"
                                        >
                                            {post.status === "published" ? "Move to Draft" : "Publish"}
                                        </button>

                                        {post.status === "published" && (
                                            <Link
                                                href={`/blog/${post.slug}`}
                                                target="_blank"
                                                title="View Post"
                                                className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                            >
                                                <ArrowSquareOut size={15} />
                                            </Link>
                                        )}

                                        {confirmDeleteId === post.id ? (
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    disabled={busyId === post.id}
                                                    onClick={() => handleDelete(post.id)}
                                                    className="px-2.5 py-1.5 text-xs font-bold bg-red-600 text-white border border-red-500"
                                                >
                                                    Confirm Delete
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmDeleteId(null)}
                                                    className="px-2 py-1.5 text-xs text-secondaryWhite hover:text-primaryWhite"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                title="Delete Post"
                                                onClick={() => setConfirmDeleteId(post.id)}
                                                className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-red-400 hover:text-red-400"
                                            >
                                                <Trash size={15} />
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
