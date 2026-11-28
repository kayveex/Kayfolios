"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowSquareOut,
    Calendar,
    Camera,
    Eye,
    EyeSlash,
    Images,
    MagnifyingGlass,
    NotePencil,
    Plus,
    PushPin,
    Star,
    Trash,
    UploadSimple,
    X,
} from "@phosphor-icons/react";
import ImageCropModal from "./ImageCropModal";

const CATEGORY_PRESETS = [
    "SchoolEvent",
    "LabPractice",
    "Coaching",
    "Competition",
    "Workshop",
];

const EMPTY_FORM = {
    title: "",
    category: "SchoolEvent",
    eventDate: "",
    caption: "",
    images: [],
    sortOrder: 0,
    isFeatured: true,
    isPublished: true,
};

const SchoolEventsManager = ({ events, setEvents }) => {
    const router = useRouter();
    const fileInputRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [imageUrlInput, setImageUrlInput] = useState("");
    const [cropFile, setCropFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const filteredEvents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return events;
        return events.filter(
            (ev) =>
                ev.title.toLowerCase().includes(q) ||
                ev.category.toLowerCase().includes(q) ||
                ev.eventDate.toLowerCase().includes(q) ||
                ev.caption.toLowerCase().includes(q)
        );
    }, [events, searchQuery]);

    const openCreate = () => {
        setEditingId(null);
        setForm({ ...EMPTY_FORM, sortOrder: events.length + 1 });
        setImageUrlInput("");
        setErrorMsg("");
        setShowForm(true);
    };

    const openEdit = (ev) => {
        const imgs = Array.isArray(ev.images) && ev.images.length > 0
            ? ev.images
            : ev.image
            ? [ev.image]
            : [];
        setEditingId(ev.id);
        setForm({
            title: ev.title || "",
            category: ev.category || "SchoolEvent",
            eventDate: ev.eventDate || "",
            caption: ev.caption || "",
            images: imgs,
            sortOrder: ev.sortOrder ?? 0,
            isFeatured: Boolean(ev.isFeatured),
            isPublished: Boolean(ev.isPublished),
        });
        setImageUrlInput("");
        setErrorMsg("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setImageUrlInput("");
        setErrorMsg("");
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setErrorMsg("");
        setCropFile(file);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const uploadCroppedFile = async (fileToUpload) => {
        setCropFile(null);
        setUploading(true);
        setErrorMsg("");
        try {
            const fd = new FormData();
            fd.append("file", fileToUpload);
            const res = await fetch("/api/admin/upload", {
                method: "POST",
                body: fd,
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "Failed to upload photo.");
                return;
            }
            setForm((prev) => ({
                ...prev,
                images: prev.images.includes(data.url)
                    ? prev.images
                    : [...prev.images, data.url],
            }));
        } catch {
            setErrorMsg("Network error while uploading photo.");
        } finally {
            setUploading(false);
        }
    };

    const handleAddImageUrl = () => {
        const url = imageUrlInput.trim();
        if (!url) return;
        setForm((prev) => ({
            ...prev,
            images: prev.images.includes(url) ? prev.images : [...prev.images, url],
        }));
        setImageUrlInput("");
    };

    const handleSetCover = (idx) => {
        setForm((prev) => {
            if (idx <= 0 || idx >= prev.images.length) return prev;
            const next = [...prev.images];
            const [picked] = next.splice(idx, 1);
            next.unshift(picked);
            return { ...prev, images: next };
        });
    };

    const handleRemoveImage = (idx) => {
        setForm((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== idx),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            setErrorMsg("Event title is required.");
            return;
        }

        setSaving(true);
        setErrorMsg("");

        const payload = {
            title: form.title.trim(),
            category: form.category.trim() || "SchoolEvent",
            eventDate: form.eventDate.trim(),
            caption: form.caption.trim(),
            images: form.images,
            image: form.images[0] || "",
            sortOrder: Number(form.sortOrder) || 0,
            isFeatured: Boolean(form.isFeatured),
            isPublished: Boolean(form.isPublished),
        };

        try {
            const endpoint = editingId
                ? `/api/admin/school-events/${editingId}`
                : "/api/admin/school-events";
            const method = editingId ? "PATCH" : "POST";

            const res = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "Failed to save school event.");
                return;
            }

            if (editingId) {
                setEvents((prev) =>
                    prev
                        .map((ev) => (ev.id === editingId ? data.event : ev))
                        .sort((a, b) => a.sortOrder - b.sortOrder || b.id - a.id)
                );
            } else {
                setEvents((prev) =>
                    [...prev, data.event].sort(
                        (a, b) => a.sortOrder - b.sortOrder || b.id - a.id
                    )
                );
            }

            closeForm();
            router.refresh();
        } catch {
            setErrorMsg("Network error while saving school event.");
        } finally {
            setSaving(false);
        }
    };

    const handleQuickToggle = async (ev, field) => {
        setBusyId(ev.id);
        try {
            const res = await fetch(`/api/admin/school-events/${ev.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ [field]: !ev[field] }),
            });
            if (res.ok) {
                const { event: updated } = await res.json();
                setEvents((prev) =>
                    prev.map((item) => (item.id === ev.id ? updated : item))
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
            const res = await fetch(`/api/admin/school-events/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setEvents((prev) => prev.filter((ev) => ev.id !== id));
                setConfirmDeleteId(null);
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="flex flex-col gap-5">
            {cropFile && (
                <ImageCropModal
                    file={cropFile}
                    defaultAspect="16:9"
                    onConfirm={uploadCroppedFile}
                    onCancel={() => setCropFile(null)}
                />
            )}

            {/* Toolbar */}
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
                        placeholder="Search events by title, category, date, or caption..."
                        className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                    />
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <Link
                        href="/school-events"
                        target="_blank"
                        className="px-3 py-2 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                    >
                        <span>View Gallery</span>
                        <ArrowSquareOut size={14} />
                    </Link>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-3.5 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150 inline-flex items-center gap-1.5"
                    >
                        <Plus size={15} weight="bold" />
                        Add Event
                    </button>
                </div>
            </div>

            {/* Inline Create/Edit Form */}
            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-surface border-2 border-primaryYellow p-5 flex flex-col gap-4 shadow-brutal-sm"
                >
                    <div className="flex items-center justify-between border-b border-primaryWhite/15 pb-3">
                        <h2 className="text-sm sm:text-base font-bold text-primaryWhite">
                            {editingId ? "Edit School Event" : "Add School Moment / Event"}
                        </h2>
                        <button
                            type="button"
                            onClick={closeForm}
                            className="p-1 text-secondaryWhite hover:text-primaryWhite"
                            title="Close"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {errorMsg && (
                        <div className="bg-red-950/60 border border-red-400 text-red-200 text-xs px-3 py-2">
                            {errorMsg}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex flex-col gap-1.5 text-xs md:col-span-2">
                            <span className="text-primaryWhite font-semibold">
                                Event Title *
                            </span>
                            <input
                                type="text"
                                required
                                value={form.title}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, title: e.target.value }))
                                }
                                placeholder="e.g. Informatics Class Hackathon & Prototype Demo"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <div className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">Category</span>
                            <input
                                type="text"
                                value={form.category}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, category: e.target.value }))
                                }
                                placeholder="SchoolEvent"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {CATEGORY_PRESETS.map((preset) => (
                                    <button
                                        key={preset}
                                        type="button"
                                        onClick={() =>
                                            setForm((prev) => ({ ...prev, category: preset }))
                                        }
                                        className={`px-2 py-0.5 text-[10px] border ${
                                            form.category === preset
                                                ? "bg-primaryYellow text-background border-primaryYellow font-bold"
                                                : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow"
                                        }`}
                                    >
                                        #{preset}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Event Date
                            </span>
                            <input
                                type="text"
                                value={form.eventDate}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, eventDate: e.target.value }))
                                }
                                placeholder="e.g. Nov 2026 or 14 Oct 2026"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-xs md:col-span-2">
                            <span className="text-primaryWhite font-semibold">
                                Caption / Story
                            </span>
                            <textarea
                                rows={3}
                                value={form.caption}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, caption: e.target.value }))
                                }
                                placeholder="Describe the moment, students involved, or key highlights..."
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none resize-y"
                            />
                        </label>

                        {/* Multi-Photo Upload & Gallery */}
                        <div className="flex flex-col gap-2.5 text-xs md:col-span-2 bg-surfaceDark/60 border border-primaryWhite/20 p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-primaryWhite font-semibold inline-flex items-center gap-1.5">
                                    <Images size={15} className="text-primaryYellow" />
                                    Event Photos ({form.images.length})
                                </span>
                                <span className="text-[11px] text-secondaryWhite">
                                    First photo is used as the card cover. Upload opens crop tool.
                                </span>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    disabled={uploading}
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-3.5 py-2 bg-primaryYellow text-background font-bold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
                                >
                                    <UploadSimple size={14} weight="bold" />
                                    {uploading ? "Uploading..." : "Upload & Crop Photo"}
                                </button>

                                <div className="flex flex-1 gap-2">
                                    <input
                                        type="text"
                                        value={imageUrlInput}
                                        onChange={(e) => setImageUrlInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleAddImageUrl();
                                            }
                                        }}
                                        placeholder="Or paste photo URL (/assets/... or https://...)"
                                        className="flex-1 min-w-0 bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddImageUrl}
                                        className="px-3 py-2 bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow font-semibold shrink-0"
                                    >
                                        Add URL
                                    </button>
                                </div>
                            </div>

                            {form.images.length > 0 && (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                                    {form.images.map((url, idx) => (
                                        <div
                                            key={`${url}-${idx}`}
                                            className={`relative border-2 bg-surfaceDark overflow-hidden ${
                                                idx === 0
                                                    ? "border-primaryYellow"
                                                    : "border-primaryWhite/30"
                                            }`}
                                        >
                                            <img
                                                src={url}
                                                alt={`Event photo ${idx + 1}`}
                                                className="w-full aspect-video object-cover"
                                            />
                                            <div className="flex items-center justify-between gap-1 px-2 py-1 bg-surface border-t border-primaryWhite/15">
                                                {idx === 0 ? (
                                                    <span className="text-[10px] font-bold text-primaryYellow inline-flex items-center gap-1">
                                                        <Star size={11} weight="fill" />
                                                        Cover
                                                    </span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSetCover(idx)}
                                                        className="text-[10px] text-secondaryWhite hover:text-primaryYellow"
                                                    >
                                                        Set Cover
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveImage(idx)}
                                                    title="Remove photo"
                                                    className="text-secondaryWhite hover:text-red-400 p-0.5"
                                                >
                                                    <X size={13} weight="bold" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Display Order (smaller = first)
                            </span>
                            <input
                                type="number"
                                value={form.sortOrder}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
                                }
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <div className="flex flex-wrap items-center gap-5 pt-1">
                            <label className="inline-flex items-center gap-2 text-xs text-primaryWhite cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={form.isPublished}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            isPublished: e.target.checked,
                                        }))
                                    }
                                    className="accent-[#FFA841] w-4 h-4"
                                />
                                <span>Published (visible on /school-events)</span>
                            </label>

                            <label className="inline-flex items-center gap-2 text-xs text-primaryWhite cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={form.isFeatured}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            isFeatured: e.target.checked,
                                        }))
                                    }
                                    className="accent-[#FFA841] w-4 h-4"
                                />
                                <span>Pin to Home Page</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-primaryWhite/15">
                        <button
                            type="button"
                            onClick={closeForm}
                            className="px-4 py-2 text-xs font-semibold text-secondaryWhite hover:text-primaryWhite border border-primaryWhite/30"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving || uploading}
                            className="px-4 py-2 text-xs font-bold bg-primaryYellow text-background border-2 border-primaryYellow disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                ? "Update Event"
                                : "Save Event"}
                        </button>
                    </div>
                </form>
            )}

            {/* Events List */}
            {filteredEvents.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <Camera size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No school events found.
                    </p>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                    >
                        + Add First Event
                    </button>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filteredEvents.map((ev) => {
                        const photoCount = Array.isArray(ev.images)
                            ? ev.images.length
                            : ev.image
                            ? 1
                            : 0;
                        const cover = ev.images?.[0] || ev.image;
                        return (
                            <article
                                key={ev.id}
                                className="bg-surface border-2 border-primaryWhite/60 hover:border-primaryYellow p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
                            >
                                <div className="flex items-start gap-4 min-w-0 flex-1">
                                    {cover ? (
                                        <div className="relative w-24 h-16 border border-primaryWhite/40 shrink-0 hidden sm:block bg-surfaceDark overflow-hidden">
                                            <img
                                                src={cover}
                                                alt={ev.title}
                                                className="w-full h-full object-cover"
                                            />
                                            {photoCount > 1 && (
                                                <span className="absolute bottom-1 right-1 bg-background/90 text-primaryYellow text-[10px] font-bold px-1.5 py-0.5 border border-primaryYellow/60">
                                                    {photoCount}
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="w-24 h-16 bg-surfaceDark border border-primaryWhite/20 shrink-0 hidden sm:flex items-center justify-center text-primaryYellow">
                                            <Camera size={22} />
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <span
                                                className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${
                                                    ev.isPublished
                                                        ? "bg-primaryYellow text-background border-primaryYellow"
                                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30"
                                                }`}
                                            >
                                                {ev.isPublished ? "Published" : "Hidden"}
                                            </span>
                                            {ev.isFeatured && (
                                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-surfaceDark text-primaryYellow border border-primaryYellow/60">
                                                    On Home
                                                </span>
                                            )}
                                            <span className="text-[10px] text-primaryYellow bg-surfaceDark px-1.5 py-0.5 border border-primaryYellow/40">
                                                #{ev.category}
                                            </span>
                                            {photoCount > 0 && (
                                                <span className="text-[11px] text-secondaryWhite inline-flex items-center gap-1">
                                                    <Images size={12} className="text-primaryYellow" />
                                                    {photoCount} {photoCount === 1 ? "photo" : "photos"}
                                                </span>
                                            )}
                                            {ev.eventDate && (
                                                <span className="text-[11px] text-secondaryWhite inline-flex items-center gap-1">
                                                    <Calendar size={12} className="text-primaryYellow" />
                                                    {ev.eventDate}
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="text-primaryWhite font-bold text-sm sm:text-base line-clamp-1">
                                            {ev.title}
                                        </h3>

                                        {ev.caption && (
                                            <p className="text-xs text-secondaryWhite line-clamp-1 mt-0.5">
                                                {ev.caption}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(ev)}
                                        className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                    >
                                        <NotePencil size={14} />
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busyId === ev.id}
                                        onClick={() => handleQuickToggle(ev, "isFeatured")}
                                        title={ev.isFeatured ? "Unpin from Home" : "Pin to Home"}
                                        className={`px-2.5 py-1.5 text-xs font-semibold bg-surfaceDark border inline-flex items-center gap-1 disabled:opacity-50 ${
                                            ev.isFeatured
                                                ? "border-primaryYellow/60 text-primaryYellow hover:bg-primaryYellow hover:text-background"
                                                : "border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                        }`}
                                    >
                                        <PushPin size={14} />
                                        {ev.isFeatured ? "Pinned" : "Pin"}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={busyId === ev.id}
                                        onClick={() => handleQuickToggle(ev, "isPublished")}
                                        title={ev.isPublished ? "Hide event" : "Publish event"}
                                        className="px-2.5 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1 disabled:opacity-50"
                                    >
                                        {ev.isPublished ? (
                                            <>
                                                <EyeSlash size={14} />
                                                Hide
                                            </>
                                        ) : (
                                            <>
                                                <Eye size={14} />
                                                Publish
                                            </>
                                        )}
                                    </button>

                                    {confirmDeleteId === ev.id ? (
                                        <div className="inline-flex items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={busyId === ev.id}
                                                onClick={() => handleDelete(ev.id)}
                                                className="px-2.5 py-1.5 text-xs font-bold bg-red-600 text-white border border-red-500"
                                            >
                                                Confirm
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
                                            title="Delete Event"
                                            onClick={() => setConfirmDeleteId(ev.id)}
                                            className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-red-400 hover:text-red-400"
                                        >
                                            <Trash size={15} />
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SchoolEventsManager;
