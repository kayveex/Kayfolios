"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Clock, MagnifyingGlass, X } from "@phosphor-icons/react";
import BlogCard from "./small/blogcard";

const BlogList = ({ posts, tags }) => {
    const [selectedTag, setSelectedTag] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    // Baca query ?tag= dari URL di client agar /blog tetap static-generated
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tagParam = params.get("tag");
        if (tagParam && tags.some((t) => t.name === tagParam)) {
            setSelectedTag(tagParam);
        }
    }, [tags]);

    const filteredPosts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return posts.filter((post) => {
            const matchesTag = selectedTag === "all" || post.tags.includes(selectedTag);
            if (!matchesTag) return false;
            if (!q) return true;

            return (
                post.title.toLowerCase().includes(q) ||
                post.excerpt.toLowerCase().includes(q) ||
                post.tags.some((t) => t.toLowerCase().includes(q))
            );
        });
    }, [posts, selectedTag, searchQuery]);

    const isDefaultView = selectedTag === "all" && searchQuery.trim() === "";
    const featuredPost = isDefaultView && filteredPosts.length > 0 ? filteredPosts[0] : null;
    const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

    const resetFilters = () => {
        setSelectedTag("all");
        setSearchQuery("");
    };

    if (posts.length === 0) {
        return (
            <div className="border-2 border-primaryWhite/40 bg-surface p-12 text-center shadow-brutal">
                <p className="text-primaryWhite font-semibold text-base">
                    Belum ada artikel yang dipublikasikan.
                </p>
                <p className="text-secondaryWhite text-sm mt-2">
                    Tambahkan file <code className="text-primaryYellow">.mdx</code> di{" "}
                    <code className="text-primaryYellow">src/content/posts/</code> untuk memulai.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            {/* Search & Tag Filter Bar */}
            <div className="flex flex-col gap-4 bg-surface border-2 border-primaryWhite/30 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                    {/* Search Input */}
                    <div className="relative flex-1 max-w-md">
                        <MagnifyingGlass
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-primaryYellow pointer-events-none"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari judul, topik, atau #tag..."
                            aria-label="Cari artikel"
                            className="w-full bg-surfaceDark text-primaryWhite placeholder:text-secondaryWhite/70 text-xs sm:text-sm pl-9 pr-9 py-2.5 border-2 border-primaryWhite/40 focus:border-primaryYellow focus:outline-none transition-colors"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Hapus pencarian"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondaryWhite hover:text-primaryYellow"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <span className="text-xs text-secondaryWhite shrink-0">
                        Menampilkan <strong className="text-primaryYellow">{filteredPosts.length}</strong>{" "}
                        dari {posts.length} artikel
                    </span>
                </div>

                {/* Tag Pills */}
                {tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => setSelectedTag("all")}
                            className={`text-xs px-3 py-1 border-2 transition-all duration-150 ${
                                selectedTag === "all"
                                    ? "bg-primaryYellow text-background border-primaryYellow font-bold shadow-brutal-sm"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30 hover:border-primaryYellow hover:text-primaryWhite"
                            }`}
                        >
                            all ({posts.length})
                        </button>
                        {tags.map((tag) => {
                            const active = selectedTag === tag.name;
                            return (
                                <button
                                    key={tag.name}
                                    type="button"
                                    onClick={() => setSelectedTag(active ? "all" : tag.name)}
                                    className={`text-xs px-3 py-1 border-2 transition-all duration-150 ${
                                        active
                                            ? "bg-primaryYellow text-background border-primaryYellow font-bold shadow-brutal-sm"
                                            : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30 hover:border-primaryYellow hover:text-primaryWhite"
                                    }`}
                                >
                                    #{tag.name} ({tag.count})
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Featured Latest Post */}
            {featuredPost && (
                <article className="grid grid-cols-1 lg:grid-cols-12 bg-surface border-2 border-primaryWhite shadow-brutal-lg group">
                    {featuredPost.coverImage && (
                        <Link
                            href={`/blog/${featuredPost.slug}`}
                            className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] lg:min-h-full overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-primaryWhite bg-surfaceDark"
                        >
                            <Image
                                src={featuredPost.coverImage}
                                alt={featuredPost.title}
                                fill
                                priority
                                sizes="(max-width: 1024px) 100vw, 42vw"
                                className="object-cover"
                            />
                        </Link>
                    )}

                    <div
                        className={`${
                            featuredPost.coverImage ? "lg:col-span-7" : "lg:col-span-12"
                        } flex flex-col justify-between p-6 sm:p-8 gap-4`}
                    >
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-0.5">
                                    Terbaru
                                </span>
                                {featuredPost.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-xs text-primaryYellow border border-primaryYellow/60 bg-surfaceDark px-2 py-0.5"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>

                            <Link href={`/blog/${featuredPost.slug}`}>
                                <h2 className="text-primaryWhite text-xl sm:text-2xl font-bold leading-snug group-hover:text-primaryYellow transition-colors duration-150">
                                    {featuredPost.title}
                                </h2>
                            </Link>

                            <p className="text-secondaryWhite text-sm leading-relaxed">
                                {featuredPost.excerpt}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-primaryWhite/15">
                            <div className="flex flex-wrap items-center gap-4 text-xs text-secondaryWhite">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar size={14} className="text-primaryYellow" />
                                    {new Date(featuredPost.date).toLocaleDateString("id-ID", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </span>
                                {featuredPost.readTime && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock size={14} className="text-primaryYellow" />
                                        {featuredPost.readTime}
                                    </span>
                                )}
                            </div>

                            <Link
                                href={`/blog/${featuredPost.slug}`}
                                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold bg-primaryYellow text-background px-4 py-2 border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150"
                            >
                                Baca Artikel
                                <ArrowRight size={15} weight="bold" />
                            </Link>
                        </div>
                    </div>
                </article>
            )}

            {/* Empty Search / Filter Result */}
            {filteredPosts.length === 0 ? (
                <div className="border-2 border-primaryWhite/30 bg-surface p-10 text-center flex flex-col items-center gap-4">
                    <p className="text-primaryWhite text-sm sm:text-base font-medium">
                        Tidak ada artikel yang cocok dengan filter saat ini.
                    </p>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="text-xs font-bold bg-primaryYellow text-background px-4 py-2 border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150"
                    >
                        Reset Filter
                    </button>
                </div>
            ) : (
                gridPosts.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {gridPosts.map((post) => (
                            <BlogCard key={post.slug} post={post} />
                        ))}
                    </div>
                )
            )}
        </div>
    );
};

export default BlogList;
