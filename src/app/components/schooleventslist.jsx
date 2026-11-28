"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
    Calendar,
    Camera,
    CaretLeft,
    CaretRight,
    Images,
    MagnifyingGlass,
    X,
} from "@phosphor-icons/react";

const SchoolEventsList = ({
    events,
    categories,
    initialCategory = "all",
    initialEventId = null,
}) => {
    const [selectedCategory, setSelectedCategory] = useState(
        initialCategory && categories.some((c) => c.name === initialCategory)
            ? initialCategory
            : "all"
    );
    const [searchQuery, setSearchQuery] = useState("");
    const [activeEventId, setActiveEventId] = useState(initialEventId);
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);

    const filteredEvents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return events.filter((ev) => {
            if (selectedCategory !== "all" && ev.category !== selectedCategory) {
                return false;
            }
            if (!q) return true;
            return (
                ev.title.toLowerCase().includes(q) ||
                ev.caption.toLowerCase().includes(q) ||
                ev.category.toLowerCase().includes(q) ||
                ev.eventDate.toLowerCase().includes(q)
            );
        });
    }, [events, selectedCategory, searchQuery]);

    const activeIndex = useMemo(() => {
        if (!activeEventId) return -1;
        return filteredEvents.findIndex((ev) => ev.id === activeEventId);
    }, [filteredEvents, activeEventId]);

    const activeEvent = activeIndex >= 0 ? filteredEvents[activeIndex] : null;
    const activePhotos = useMemo(() => {
        if (!activeEvent) return [];
        if (Array.isArray(activeEvent.images) && activeEvent.images.length > 0) {
            return activeEvent.images;
        }
        return activeEvent.image ? [activeEvent.image] : [];
    }, [activeEvent]);

    useEffect(() => {
        setActivePhotoIndex(0);
    }, [activeEventId]);

    useEffect(() => {
        if (!activeEvent) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setActiveEventId(null);
            } else if (e.key === "ArrowLeft") {
                if (activePhotos.length > 1 && activePhotoIndex > 0) {
                    setActivePhotoIndex((i) => i - 1);
                } else if (activeIndex > 0) {
                    setActiveEventId(filteredEvents[activeIndex - 1].id);
                }
            } else if (e.key === "ArrowRight") {
                if (
                    activePhotos.length > 1 &&
                    activePhotoIndex < activePhotos.length - 1
                ) {
                    setActivePhotoIndex((i) => i + 1);
                } else if (activeIndex < filteredEvents.length - 1) {
                    setActiveEventId(filteredEvents[activeIndex + 1].id);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeEvent, activeIndex, activePhotos.length, activePhotoIndex, filteredEvents]);

    const resetFilters = () => {
        setSelectedCategory("all");
        setSearchQuery("");
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Search & Category Filters */}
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
                            placeholder="Search events by title, caption, date, or category..."
                            aria-label="Search school events"
                            className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                        />
                    </div>
                    <span className="text-xs text-secondaryWhite shrink-0">
                        Showing{" "}
                        <strong className="text-primaryWhite">
                            {filteredEvents.length}
                        </strong>{" "}
                        of {events.length} {events.length === 1 ? "event" : "events"}
                    </span>
                </div>

                {categories.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedCategory("all")}
                            className={`px-3 py-1 text-xs font-semibold border transition-colors ${
                                selectedCategory === "all"
                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                            }`}
                        >
                            All ({events.length})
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
            </div>

            {/* Events Grid */}
            {filteredEvents.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <Camera size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No school moments match your current filter.
                    </p>
                    {(selectedCategory !== "all" || searchQuery) && (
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
                    {filteredEvents.map((moment) => {
                        const cover = moment.images?.[0] || moment.image;
                        const photoCount = Array.isArray(moment.images)
                            ? moment.images.length
                            : cover
                            ? 1
                            : 0;

                        return (
                            <article
                                key={moment.id}
                                className="flex flex-col bg-surface border-2 border-primaryWhite/80 shadow-brutal hover:border-primaryYellow hover:shadow-brutal-yellow transition-colors duration-150"
                            >
                                <button
                                    type="button"
                                    onClick={() => setActiveEventId(moment.id)}
                                    aria-label={`View details for ${moment.title}`}
                                    className="relative w-full aspect-video border-b-2 border-primaryWhite/80 bg-surfaceDark overflow-hidden flex items-center justify-center text-left focus:outline-none focus:ring-2 focus:ring-primaryYellow"
                                >
                                    {cover ? (
                                        <>
                                            <Image
                                                src={cover}
                                                alt={moment.title}
                                                fill
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                                className="object-cover"
                                            />
                                            {photoCount > 1 && (
                                                <span className="absolute bottom-2 right-2 bg-background/90 text-primaryYellow border border-primaryYellow/70 text-[11px] font-bold px-2 py-0.5 inline-flex items-center gap-1">
                                                    <Images size={13} weight="bold" />
                                                    {photoCount}
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center px-4 gap-2">
                                            <Camera size={28} className="text-primaryYellow/80" />
                                            <span className="text-xs font-semibold text-primaryWhite/80">
                                                School Moment
                                            </span>
                                        </div>
                                    )}
                                </button>

                                <div className="flex flex-col p-5 gap-2.5 flex-1">
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCategory(moment.category)}
                                            className="font-semibold text-primaryYellow bg-surfaceDark border border-primaryYellow/60 px-2 py-0.5 hover:bg-primaryYellow hover:text-background transition-colors"
                                        >
                                            #{moment.category}
                                        </button>
                                        {moment.eventDate && (
                                            <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                                <Calendar size={12} className="text-primaryYellow" />
                                                {moment.eventDate}
                                            </span>
                                        )}
                                    </div>

                                    <h2 className="text-base font-bold text-primaryWhite leading-snug">
                                        <button
                                            type="button"
                                            onClick={() => setActiveEventId(moment.id)}
                                            className="text-left hover:text-primaryYellow transition-colors"
                                        >
                                            {moment.title}
                                        </button>
                                    </h2>

                                    {moment.caption && (
                                        <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed flex-1">
                                            {moment.caption}
                                        </p>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Accessible Lightbox Modal with Multi-Photo Carousel */}
            {activeEvent && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeEvent.title}
                    onClick={() => setActiveEventId(null)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-6"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-3xl bg-surface border-2 border-primaryYellow shadow-brutal-yellow overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-primaryWhite/20 bg-surfaceDark">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-primaryYellow bg-surface border border-primaryYellow/60 px-2 py-0.5">
                                    #{activeEvent.category}
                                </span>
                                {activeEvent.eventDate && (
                                    <span className="inline-flex items-center gap-1 text-secondaryWhite">
                                        <Calendar size={13} className="text-primaryYellow" />
                                        {activeEvent.eventDate}
                                    </span>
                                )}
                                {activePhotos.length > 1 && (
                                    <span className="text-[11px] text-primaryWhite/80 font-semibold">
                                        Photo {activePhotoIndex + 1} / {activePhotos.length}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={activeIndex <= 0}
                                    onClick={() =>
                                        setActiveEventId(filteredEvents[activeIndex - 1].id)
                                    }
                                    title="Previous Event"
                                    aria-label="Previous event"
                                    className="px-2 py-1 text-[11px] border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30 inline-flex items-center gap-1"
                                >
                                    <CaretLeft size={14} weight="bold" />
                                    <span className="hidden sm:inline">Prev</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={activeIndex >= filteredEvents.length - 1}
                                    onClick={() =>
                                        setActiveEventId(filteredEvents[activeIndex + 1].id)
                                    }
                                    title="Next Event"
                                    aria-label="Next event"
                                    className="px-2 py-1 text-[11px] border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30 inline-flex items-center gap-1"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <CaretRight size={14} weight="bold" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveEventId(null)}
                                    aria-label="Close modal"
                                    className="p-1.5 border border-primaryWhite/30 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow ml-1"
                                >
                                    <X size={16} weight="bold" />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-y-auto">
                            <div className="relative w-full aspect-video bg-surfaceDark border-b-2 border-primaryWhite/20 flex items-center justify-center">
                                {activePhotos.length > 0 ? (
                                    <>
                                        <Image
                                            src={activePhotos[activePhotoIndex] || activePhotos[0]}
                                            alt={`${activeEvent.title} photo ${activePhotoIndex + 1}`}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 768px"
                                            className="object-contain"
                                        />
                                        {activePhotos.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={activePhotoIndex <= 0}
                                                    onClick={() =>
                                                        setActivePhotoIndex((i) => Math.max(0, i - 1))
                                                    }
                                                    aria-label="Previous photo"
                                                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-background/85 border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30"
                                                >
                                                    <CaretLeft size={18} weight="bold" />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={
                                                        activePhotoIndex >= activePhotos.length - 1
                                                    }
                                                    onClick={() =>
                                                        setActivePhotoIndex((i) =>
                                                            Math.min(activePhotos.length - 1, i + 1)
                                                        )
                                                    }
                                                    aria-label="Next photo"
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-background/85 border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow disabled:opacity-30"
                                                >
                                                    <CaretRight size={18} weight="bold" />
                                                </button>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-2 text-secondaryWhite">
                                        <Camera size={36} className="text-primaryYellow/80" />
                                        <span className="text-xs">No photo uploaded yet</span>
                                    </div>
                                )}
                            </div>

                            {/* Thumbnail strip when multiple photos exist */}
                            {activePhotos.length > 1 && (
                                <div className="px-4 py-2.5 bg-surfaceDark border-b border-primaryWhite/15 flex items-center gap-2 overflow-x-auto">
                                    {activePhotos.map((url, idx) => (
                                        <button
                                            key={`${url}-${idx}`}
                                            type="button"
                                            onClick={() => setActivePhotoIndex(idx)}
                                            aria-label={`View photo ${idx + 1}`}
                                            className={`relative w-16 h-10 shrink-0 border-2 overflow-hidden ${
                                                idx === activePhotoIndex
                                                    ? "border-primaryYellow"
                                                    : "border-primaryWhite/25 opacity-70 hover:opacity-100"
                                            }`}
                                        >
                                            <Image
                                                src={url}
                                                alt={`Thumbnail ${idx + 1}`}
                                                fill
                                                sizes="64px"
                                                className="object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div className="p-5 sm:p-6 space-y-3">
                                <h3 className="text-lg sm:text-xl font-bold text-primaryWhite leading-snug">
                                    {activeEvent.title}
                                </h3>
                                {activeEvent.caption && (
                                    <p className="text-xs sm:text-sm text-secondaryWhite leading-relaxed whitespace-pre-line">
                                        {activeEvent.caption}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SchoolEventsList;
