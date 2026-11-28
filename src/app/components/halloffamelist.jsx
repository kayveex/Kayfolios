"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
    ArrowSquareOut,
    CaretLeft,
    CaretRight,
    ChalkboardTeacher,
    GitBranch,
    GithubLogo,
    InstagramLogo,
    LinkedinLogo,
    MagnifyingGlass,
    RocketLaunch,
    UserCircle,
    X,
} from "@phosphor-icons/react";

const HALL_OF_FAME_ORIGIN_LABELS = {
    ClassProject: "Class Project",
    Extracurricular: "Extracurricular",
    Personal: "Personal Work",
    Competition: "Competition Entry",
};

const HallOfFameList = ({
    items,
    categories,
    initialCategory = "all",
    initialWorkId = null,
}) => {
    const [selectedCategory, setSelectedCategory] = useState(
        initialCategory && categories.some((c) => c.name === initialCategory)
            ? initialCategory
            : "all"
    );
    const [selectedOrigin, setSelectedOrigin] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeWorkId, setActiveWorkId] = useState(initialWorkId);

    const originOptions = useMemo(() => {
        const counts = new Map();
        for (const item of items) {
            const o = item.originType || "ClassProject";
            counts.set(o, (counts.get(o) || 0) + 1);
        }
        return Array.from(counts.entries()).map(([key, count]) => ({
            key,
            label: HALL_OF_FAME_ORIGIN_LABELS[key] || key,
            count,
        }));
    }, [items]);

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return items.filter((item) => {
            if (selectedCategory !== "all" && item.category !== selectedCategory) {
                return false;
            }
            if (selectedOrigin !== "all" && item.originType !== selectedOrigin) {
                return false;
            }
            if (!q) return true;
            return (
                item.title.toLowerCase().includes(q) ||
                item.studentName.toLowerCase().includes(q) ||
                item.studentClass.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q) ||
                item.summary.toLowerCase().includes(q) ||
                item.teacherNote.toLowerCase().includes(q) ||
                item.techStack.some((t) => t.toLowerCase().includes(q))
            );
        });
    }, [items, selectedCategory, selectedOrigin, searchQuery]);

    const activeIndex = useMemo(() => {
        if (!activeWorkId) return -1;
        return filteredItems.findIndex((item) => item.id === activeWorkId);
    }, [filteredItems, activeWorkId]);

    const activeWork = activeIndex >= 0 ? filteredItems[activeIndex] : null;

    useEffect(() => {
        if (!activeWork) return;
        const onKey = (e) => {
            if (e.key === "Escape") {
                setActiveWorkId(null);
            } else if (e.key === "ArrowLeft" && activeIndex > 0) {
                setActiveWorkId(filteredItems[activeIndex - 1].id);
            } else if (e.key === "ArrowRight" && activeIndex < filteredItems.length - 1) {
                setActiveWorkId(filteredItems[activeIndex + 1].id);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [activeWork, activeIndex, filteredItems]);

    const resetFilters = () => {
        setSelectedCategory("all");
        setSelectedOrigin("all");
        setSearchQuery("");
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Search & Filters */}
            <div className="bg-surface border-2 border-primaryWhite/40 p-4 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1">
                        <MagnifyingGlass
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-primaryYellow"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search student works by title, student name, class, or tech stack..."
                            aria-label="Search student works"
                            className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                        />
                    </div>
                    <span className="text-xs text-secondaryWhite shrink-0">
                        Showing{" "}
                        <strong className="text-primaryWhite">
                            {filteredItems.length}
                        </strong>{" "}
                        of {items.length}{" "}
                        {items.length === 1 ? "work" : "works"}
                    </span>
                </div>

                {/* Category Filter Pills */}
                {categories.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-secondaryWhite mr-1">
                            Category:
                        </span>
                        <button
                            type="button"
                            onClick={() => setSelectedCategory("all")}
                            className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                selectedCategory === "all"
                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                            }`}
                        >
                            All ({items.length})
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.name}
                                type="button"
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                    selectedCategory === cat.name
                                        ? "bg-primaryYellow text-background border-primaryYellow"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                                }`}
                            >
                                #{cat.name} ({cat.count})
                            </button>
                        ))}
                    </div>
                )}

                {/* Origin Filter Pills */}
                {originOptions.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold text-secondaryWhite mr-1">
                            Origin:
                        </span>
                        <button
                            type="button"
                            onClick={() => setSelectedOrigin("all")}
                            className={`px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                                selectedOrigin === "all"
                                    ? "bg-primaryWhite text-background border-primaryWhite"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryWhite"
                            }`}
                        >
                            All Origins
                        </button>
                        {originOptions.map((orig) => (
                            <button
                                key={orig.key}
                                type="button"
                                onClick={() => setSelectedOrigin(orig.key)}
                                className={`px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                                    selectedOrigin === orig.key
                                        ? "bg-primaryWhite text-background border-primaryWhite"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryWhite"
                                }`}
                            >
                                {orig.label} ({orig.count})
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Grid */}
            {filteredItems.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <RocketLaunch size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No student works match your current filter.
                    </p>
                    {(selectedCategory !== "all" || selectedOrigin !== "all" || searchQuery) && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredItems.map((item) => (
                        <article
                            key={item.id}
                            className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveWorkId(item.id)}
                                aria-label={`Inspect student work ${item.title}`}
                                className="relative w-full aspect-video border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primaryYellow"
                            >
                                {item.coverImage ? (
                                    <Image
                                        src={item.coverImage}
                                        alt={item.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                        <RocketLaunch size={32} className="text-primaryYellow/80" />
                                        <span className="text-xs font-semibold text-primaryWhite/80">
                                            Student Product Preview
                                        </span>
                                    </div>
                                )}
                                {item.awardBadge && (
                                    <span className="absolute top-2.5 left-2.5 bg-primaryYellow text-background text-[10px] font-bold uppercase px-2 py-0.5 border border-background shadow-brutal-sm">
                                        ★ {item.awardBadge}
                                    </span>
                                )}
                            </button>

                            <div className="flex flex-col p-5 gap-3 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCategory(item.category)}
                                        className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5 hover:bg-primaryYellow hover:text-background transition-colors"
                                    >
                                        #{item.category}
                                    </button>
                                    <span className="text-secondaryWhite bg-surfaceDark border border-primaryWhite/20 px-2 py-0.5 text-[10px]">
                                        {HALL_OF_FAME_ORIGIN_LABELS[item.originType] ||
                                            item.originType}
                                    </span>
                                </div>

                                <h2 className="text-base font-bold text-primaryWhite leading-snug">
                                    <button
                                        type="button"
                                        onClick={() => setActiveWorkId(item.id)}
                                        className="text-left hover:text-primaryYellow transition-colors"
                                    >
                                        {item.title}
                                    </button>
                                </h2>

                                <div className="flex items-center gap-2.5">
                                    {item.studentAvatar ? (
                                        <Image
                                            src={item.studentAvatar}
                                            alt={item.studentName}
                                            width={28}
                                            height={28}
                                            className="w-7 h-7 rounded-full object-cover border border-primaryYellow shrink-0"
                                        />
                                    ) : (
                                        <UserCircle
                                            size={28}
                                            className="text-primaryYellow shrink-0"
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-primaryWhite truncate">
                                            {item.studentName}
                                        </p>
                                        {item.studentClass && (
                                            <p className="text-[11px] text-secondaryWhite truncate">
                                                {item.studentClass}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {item.summary && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                                        {item.summary}
                                    </p>
                                )}

                                {item.techStack.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {item.techStack.map((tech) => (
                                            <span
                                                key={tech}
                                                className="text-[10px] text-primaryWhite bg-surfaceDark border border-primaryWhite/25 px-2 py-0.5"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="pt-3 mt-auto border-t border-primaryWhite/15 flex items-center justify-between gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setActiveWorkId(item.id)}
                                        className="text-xs font-semibold text-primaryWhite hover:text-primaryYellow transition-colors"
                                    >
                                        View Detail →
                                    </button>
                                    <div className="flex items-center gap-3">
                                        {item.repoUrl && (
                                            <a
                                                href={item.repoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-secondaryWhite hover:text-primaryYellow inline-flex items-center gap-1"
                                            >
                                                <GitBranch size={13} />
                                                <span>Code</span>
                                            </a>
                                        )}
                                        {item.demoUrl && (
                                            <a
                                                href={item.demoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-primaryYellow hover:underline inline-flex items-center gap-1"
                                            >
                                                <span>Live</span>
                                                <ArrowSquareOut size={13} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Detail Modal */}
            {activeWork && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeWork.title}
                    onClick={() => setActiveWorkId(null)}
                    className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 overflow-y-auto"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-surface border-2 border-primaryYellow shadow-brutal-yellow w-full max-w-3xl max-h-[92vh] overflow-y-auto my-auto"
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b-2 border-primaryWhite/20 bg-surfaceDark sticky top-0 z-10">
                            <div className="flex items-center gap-2 text-xs">
                                <span className="font-bold bg-primaryYellow text-background px-2 py-0.5">
                                    #{activeWork.category}
                                </span>
                                <span className="text-secondaryWhite">
                                    {HALL_OF_FAME_ORIGIN_LABELS[activeWork.originType] ||
                                        activeWork.originType}
                                </span>
                                {activeWork.awardBadge && (
                                    <span className="text-primaryYellow font-semibold">
                                        · ★ {activeWork.awardBadge}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={activeIndex <= 0}
                                    onClick={() =>
                                        setActiveWorkId(filteredItems[activeIndex - 1].id)
                                    }
                                    aria-label="Previous work"
                                    className="p-1.5 border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow disabled:opacity-30"
                                >
                                    <CaretLeft size={16} />
                                </button>
                                <button
                                    type="button"
                                    disabled={activeIndex >= filteredItems.length - 1}
                                    onClick={() =>
                                        setActiveWorkId(filteredItems[activeIndex + 1].id)
                                    }
                                    aria-label="Next work"
                                    className="p-1.5 border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow disabled:opacity-30"
                                >
                                    <CaretRight size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveWorkId(null)}
                                    aria-label="Close modal"
                                    className="p-1.5 border border-primaryWhite/30 text-secondaryWhite hover:text-primaryYellow hover:border-primaryYellow"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Modal Cover */}
                        <div className="relative w-full aspect-video bg-surfaceDark border-b-2 border-primaryWhite/20 flex items-center justify-center">
                            {activeWork.coverImage ? (
                                <Image
                                    src={activeWork.coverImage}
                                    alt={activeWork.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 800px"
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-secondaryWhite">
                                    <RocketLaunch size={40} className="text-primaryYellow" />
                                    <span className="text-xs">No screenshot uploaded</span>
                                </div>
                            )}
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 flex flex-col gap-5">
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold text-primaryWhite">
                                    {activeWork.title}
                                </h2>
                            </div>

                            {/* Creator Card */}
                            <div className="bg-surfaceDark border border-primaryWhite/25 p-4 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    {activeWork.studentAvatar ? (
                                        <Image
                                            src={activeWork.studentAvatar}
                                            alt={activeWork.studentName}
                                            width={44}
                                            height={44}
                                            className="w-11 h-11 rounded-full object-cover border-2 border-primaryYellow"
                                        />
                                    ) : (
                                        <UserCircle size={44} className="text-primaryYellow" />
                                    )}
                                    <div>
                                        <p className="text-sm font-bold text-primaryWhite">
                                            {activeWork.studentName}
                                        </p>
                                        {activeWork.studentClass && (
                                            <p className="text-xs text-secondaryWhite">
                                                {activeWork.studentClass}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    {activeWork.studentGithub && (
                                        <a
                                            href={activeWork.studentGithub}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Student GitHub"
                                            className="p-2 bg-surface border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                        >
                                            <GithubLogo size={16} />
                                        </a>
                                    )}
                                    {activeWork.studentLinkedin && (
                                        <a
                                            href={activeWork.studentLinkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Student LinkedIn"
                                            className="p-2 bg-surface border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                        >
                                            <LinkedinLogo size={16} />
                                        </a>
                                    )}
                                    {activeWork.studentInstagram && (
                                        <a
                                            href={activeWork.studentInstagram}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Student Instagram"
                                            className="p-2 bg-surface border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                        >
                                            <InstagramLogo size={16} />
                                        </a>
                                    )}
                                </div>
                            </div>

                            {activeWork.summary && (
                                <p className="text-sm text-secondaryWhite leading-relaxed">
                                    {activeWork.summary}
                                </p>
                            )}

                            {activeWork.teacherNote && (
                                <div className="bg-surfaceDark border-l-4 border-primaryYellow p-4 flex flex-col gap-1.5">
                                    <p className="text-xs font-bold text-primaryYellow uppercase tracking-wider inline-flex items-center gap-1.5">
                                        <ChalkboardTeacher size={15} />
                                        Teacher &amp; Coach Note
                                    </p>
                                    <p className="text-xs sm:text-sm text-primaryWhite/90 italic leading-relaxed">
                                        &ldquo;{activeWork.teacherNote}&rdquo;
                                    </p>
                                </div>
                            )}

                            {activeWork.techStack.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {activeWork.techStack.map((tech) => (
                                        <span
                                            key={tech}
                                            className="text-xs text-primaryWhite bg-surfaceDark border border-primaryWhite/30 px-2.5 py-1"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {(activeWork.demoUrl || activeWork.repoUrl) && (
                                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-primaryWhite/15">
                                    {activeWork.demoUrl && (
                                        <a
                                            href={activeWork.demoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm inline-flex items-center gap-1.5"
                                        >
                                            <span>Open Live Demo / Prototype</span>
                                            <ArrowSquareOut size={15} />
                                        </a>
                                    )}
                                    {activeWork.repoUrl && (
                                        <a
                                            href={activeWork.repoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 bg-surfaceDark text-primaryWhite font-semibold text-xs border-2 border-primaryWhite/50 hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                        >
                                            <GitBranch size={15} />
                                            <span>View Source Code</span>
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HallOfFameList;
