"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowSquareOut,
    Eye,
    EyeSlash,
    GitBranch,
    MagnifyingGlass,
    NotePencil,
    Plus,
    RocketLaunch,
    Star,
    Trash,
    UploadSimple,
    UserCircle,
    X,
} from "@phosphor-icons/react";
import ImageCropModal from "./ImageCropModal";

const CATEGORY_PRESETS = ["WebApp", "GameDev", "UIUX", "MobileApp", "Automation"];

const ORIGIN_OPTIONS = [
    { value: "ClassProject", label: "Class Project (Tugas Akhir)" },
    { value: "Extracurricular", label: "Extracurricular (Ekskul)" },
    { value: "Personal", label: "Personal Work" },
    { value: "Competition", label: "Competition Entry" },
];

const EMPTY_FORM = {
    title: "",
    studentName: "",
    studentClass: "",
    studentAvatar: "",
    studentGithub: "",
    studentLinkedin: "",
    studentInstagram: "",
    category: "WebApp",
    originType: "ClassProject",
    awardBadge: "",
    coverImage: "",
    summary: "",
    teacherNote: "",
    techStackText: "",
    demoUrl: "",
    repoUrl: "",
    sortOrder: 0,
    isFeatured: true,
    isPublished: true,
};

const HallOfFameManager = ({ items, setItems }) => {
    const router = useRouter();
    const coverInputRef = useRef(null);
    const avatarInputRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [cropTarget, setCropTarget] = useState(null); // { file, field: 'coverImage' | 'studentAvatar', aspect }
    const [saving, setSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return items;
        return items.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.studentName.toLowerCase().includes(q) ||
                item.studentClass.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q) ||
                item.summary.toLowerCase().includes(q) ||
                item.techStack.some((t) => t.toLowerCase().includes(q))
        );
    }, [items, searchQuery]);

    const openCreate = () => {
        setEditingId(null);
        setForm({ ...EMPTY_FORM, sortOrder: items.length + 1 });
        setErrorMsg("");
        setShowForm(true);
    };

    const openEdit = (item) => {
        setEditingId(item.id);
        setForm({
            title: item.title || "",
            studentName: item.studentName || "",
            studentClass: item.studentClass || "",
            studentAvatar: item.studentAvatar || "",
            studentGithub: item.studentGithub || "",
            studentLinkedin: item.studentLinkedin || "",
            studentInstagram: item.studentInstagram || "",
            category: item.category || "WebApp",
            originType: item.originType || "ClassProject",
            awardBadge: item.awardBadge || "",
            coverImage: item.coverImage || "",
            summary: item.summary || "",
            teacherNote: item.teacherNote || "",
            techStackText: Array.isArray(item.techStack) ? item.techStack.join(", ") : "",
            demoUrl: item.demoUrl || "",
            repoUrl: item.repoUrl || "",
            sortOrder: item.sortOrder ?? 0,
            isFeatured: Boolean(item.isFeatured),
            isPublished: item.isPublished !== undefined ? Boolean(item.isPublished) : true,
        });
        setErrorMsg("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setErrorMsg("");
    };

    const handleFileSelect = (e, field, aspect) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setErrorMsg("");
        setCropTarget({ file, field, aspect });
        e.target.value = "";
    };

    const uploadCroppedFile = async (fileToUpload) => {
        if (!cropTarget) return;
        const targetField = cropTarget.field;
        setCropTarget(null);
        setUploadingField(targetField);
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
                setErrorMsg(data.error || "Failed to upload image.");
                return;
            }
            setForm((prev) => ({ ...prev, [targetField]: data.url }));
        } catch {
            setErrorMsg("Network error while uploading image.");
        } finally {
            setUploadingField(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            setErrorMsg("Project title is required.");
            return;
        }
        if (!form.studentName.trim()) {
            setErrorMsg("Student name is required.");
            return;
        }

        setSaving(true);
        setErrorMsg("");

        const payload = {
            title: form.title.trim(),
            studentName: form.studentName.trim(),
            studentClass: form.studentClass.trim(),
            studentAvatar: form.studentAvatar.trim(),
            studentGithub: form.studentGithub.trim(),
            studentLinkedin: form.studentLinkedin.trim(),
            studentInstagram: form.studentInstagram.trim(),
            category: form.category.trim() || "WebApp",
            originType: form.originType,
            awardBadge: form.awardBadge.trim(),
            coverImage: form.coverImage.trim(),
            summary: form.summary.trim(),
            teacherNote: form.teacherNote.trim(),
            techStack: form.techStackText
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            demoUrl: form.demoUrl.trim(),
            repoUrl: form.repoUrl.trim(),
            sortOrder: Number(form.sortOrder) || 0,
            isFeatured: Boolean(form.isFeatured),
            isPublished: Boolean(form.isPublished),
        };

        try {
            const endpoint = editingId
                ? `/api/admin/hall-of-fame/${editingId}`
                : "/api/admin/hall-of-fame";
            const method = editingId ? "PATCH" : "POST";

            const res = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "Failed to save student work.");
                return;
            }

            if (editingId) {
                setItems((prev) =>
                    prev
                        .map((it) => (it.id === editingId ? data.item : it))
                        .sort((a, b) => a.sortOrder - b.sortOrder || b.id - a.id)
                );
            } else {
                setItems((prev) =>
                    [...prev, data.item].sort((a, b) => a.sortOrder - b.sortOrder || b.id - a.id)
                );
            }

            closeForm();
            router.refresh();
        } catch {
            setErrorMsg("Network error while saving student work.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleField = async (item, field) => {
        setBusyId(item.id);
        try {
            const res = await fetch(`/api/admin/hall-of-fame/${item.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ [field]: !item[field] }),
            });
            if (res.ok) {
                const { item: updated } = await res.json();
                setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id) => {
        setBusyId(id);
        try {
            const res = await fetch(`/api/admin/hall-of-fame/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setItems((prev) => prev.filter((it) => it.id !== id));
                setConfirmDeleteId(null);
                router.refresh();
            }
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Top Action Bar */}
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
                        placeholder="Search student works by title, student, class, or tech..."
                        className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                    />
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    <Link
                        href="/hall-of-fame"
                        target="_blank"
                        className="px-3 py-2 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                    >
                        <span>View Archive</span>
                        <ArrowSquareOut size={14} />
                    </Link>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform inline-flex items-center gap-1.5"
                    >
                        <Plus size={16} weight="bold" />
                        Add Student Work
                    </button>
                </div>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-surface border-2 border-primaryYellow shadow-brutal-yellow w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6 my-auto">
                        <div className="flex items-center justify-between gap-4 pb-4 border-b border-primaryWhite/20 mb-5">
                            <h2 className="text-lg font-bold text-primaryWhite flex items-center gap-2">
                                <RocketLaunch size={20} className="text-primaryYellow" />
                                {editingId ? "Edit Student Work" : "Add Student Work to Hall of Fame"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeForm}
                                className="p-1 text-secondaryWhite hover:text-primaryYellow"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {errorMsg && (
                            <div className="mb-4 p-3 bg-red-950/60 border border-red-400 text-red-200 text-xs">
                                {errorMsg}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
                            {/* Project Title & Category */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="font-semibold text-primaryWhite">
                                        Project / Product Title *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={form.title}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, title: e.target.value }))
                                        }
                                        placeholder="e.g. Sistem E-Voting OSIS Digital"
                                        className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="font-semibold text-primaryWhite">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        value={form.category}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                category: e.target.value,
                                            }))
                                        }
                                        placeholder="WebApp"
                                        className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                    <div className="flex flex-wrap gap-1.5">
                                        {CATEGORY_PRESETS.map((preset) => (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        category: preset,
                                                    }))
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
                            </div>

                            {/* Origin Type & Highlight Badge */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="font-semibold text-primaryWhite">
                                        Origin / Context
                                    </label>
                                    <select
                                        value={form.originType}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                originType: e.target.value,
                                            }))
                                        }
                                        className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    >
                                        {ORIGIN_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="font-semibold text-primaryWhite">
                                        Highlight Badge (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={form.awardBadge}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                awardBadge: e.target.value,
                                            }))
                                        }
                                        placeholder="e.g. Best Capstone XII, Top Design"
                                        className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Student Info */}
                            <div className="p-3.5 bg-surfaceDark/60 border border-primaryWhite/20 flex flex-col gap-3">
                                <p className="text-primaryYellow font-bold text-[11px] uppercase tracking-wider">
                                    Student Creator Info
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1">
                                        <label className="font-semibold text-primaryWhite">
                                            Student Name(s) *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={form.studentName}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    studentName: e.target.value,
                                                }))
                                            }
                                            placeholder="e.g. Rifqi Pratama"
                                            className="bg-surfaceDark text-primaryWhite p-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="font-semibold text-primaryWhite">
                                            Class / Cohort
                                        </label>
                                        <input
                                            type="text"
                                            value={form.studentClass}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    studentClass: e.target.value,
                                                }))
                                            }
                                            placeholder="e.g. XII RPL 1 · Angkatan 2025"
                                            className="bg-surfaceDark text-primaryWhite p-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <input
                                        type="url"
                                        value={form.studentGithub}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                studentGithub: e.target.value,
                                            }))
                                        }
                                        placeholder="Student GitHub URL"
                                        className="bg-surfaceDark text-primaryWhite p-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                    <input
                                        type="url"
                                        value={form.studentLinkedin}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                studentLinkedin: e.target.value,
                                            }))
                                        }
                                        placeholder="Student LinkedIn URL"
                                        className="bg-surfaceDark text-primaryWhite p-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                    <input
                                        type="url"
                                        value={form.studentInstagram}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                studentInstagram: e.target.value,
                                            }))
                                        }
                                        placeholder="Student Instagram URL"
                                        className="bg-surfaceDark text-primaryWhite p-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>

                                {/* Student Avatar Upload */}
                                <div className="flex items-center gap-3 pt-1">
                                    {form.studentAvatar ? (
                                        <img
                                            src={form.studentAvatar}
                                            alt="Avatar preview"
                                            className="w-11 h-11 rounded-full object-cover border border-primaryYellow"
                                        />
                                    ) : (
                                        <UserCircle size={40} className="text-secondaryWhite/60" />
                                    )}
                                    <input
                                        ref={avatarInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) =>
                                            handleFileSelect(e, "studentAvatar", "1:1")
                                        }
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        disabled={uploadingField === "studentAvatar"}
                                        onClick={() => avatarInputRef.current?.click()}
                                        className="px-3 py-1.5 bg-surface border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                    >
                                        <UploadSimple size={14} />
                                        {uploadingField === "studentAvatar"
                                            ? "Uploading..."
                                            : "Upload Student Avatar (1:1)"}
                                    </button>
                                    {form.studentAvatar && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    studentAvatar: "",
                                                }))
                                            }
                                            className="text-red-400 hover:underline"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Cover Image Upload (16:9) */}
                            <div className="flex flex-col gap-2">
                                <label className="font-semibold text-primaryWhite">
                                    Project Screenshot / Cover (16:9 recommended)
                                </label>
                                <div className="flex flex-wrap items-center gap-3">
                                    <input
                                        ref={coverInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) =>
                                            handleFileSelect(e, "coverImage", "16:9")
                                        }
                                        className="hidden"
                                    />
                                    <button
                                        type="button"
                                        disabled={uploadingField === "coverImage"}
                                        onClick={() => coverInputRef.current?.click()}
                                        className="px-3 py-2 bg-surfaceDark border border-primaryYellow text-primaryYellow font-semibold hover:bg-primaryYellow hover:text-background inline-flex items-center gap-1.5"
                                    >
                                        <UploadSimple size={15} />
                                        {uploadingField === "coverImage"
                                            ? "Uploading..."
                                            : "Upload & Crop Cover"}
                                    </button>
                                    <input
                                        type="text"
                                        value={form.coverImage}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                coverImage: e.target.value,
                                            }))
                                        }
                                        placeholder="Or paste image URL..."
                                        className="flex-1 min-w-[200px] bg-surfaceDark text-primaryWhite p-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>
                                {form.coverImage && (
                                    <img
                                        src={form.coverImage}
                                        alt="Cover preview"
                                        className="w-full max-h-48 object-cover border border-primaryWhite/40"
                                    />
                                )}
                            </div>

                            {/* Summary & Teacher Note */}
                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-primaryWhite">
                                    Project Summary
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.summary}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, summary: e.target.value }))
                                    }
                                    placeholder="Describe what the student built and what problem it solves..."
                                    className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-primaryWhite">
                                    Teacher / Coach Note (Review)
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.teacherNote}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            teacherNote: e.target.value,
                                        }))
                                    }
                                    placeholder="Your short review or highlight as their teacher/mentor..."
                                    className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                />
                            </div>

                            {/* Tech Stack & URLs */}
                            <div className="flex flex-col gap-1.5">
                                <label className="font-semibold text-primaryWhite">
                                    Tech Stack / Tools (comma-separated)
                                </label>
                                <input
                                    type="text"
                                    value={form.techStackText}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            techStackText: e.target.value,
                                        }))
                                    }
                                    placeholder="Next.js, Tailwind CSS, Supabase"
                                    className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label className="font-semibold text-primaryWhite">
                                        Live Demo / Prototype URL
                                    </label>
                                    <input
                                        type="url"
                                        value={form.demoUrl}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                demoUrl: e.target.value,
                                            }))
                                        }
                                        placeholder="https://..."
                                        className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label className="font-semibold text-primaryWhite">
                                        Repository / Source URL
                                    </label>
                                    <input
                                        type="url"
                                        value={form.repoUrl}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                repoUrl: e.target.value,
                                            }))
                                        }
                                        placeholder="https://github.com/..."
                                        className="bg-surfaceDark text-primaryWhite p-2.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Sort Order & Visibility */}
                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-primaryWhite/20">
                                <div className="flex items-center gap-2">
                                    <label className="font-semibold text-primaryWhite">
                                        Sort Order:
                                    </label>
                                    <input
                                        type="number"
                                        value={form.sortOrder}
                                        onChange={(e) =>
                                            setForm((prev) => ({
                                                ...prev,
                                                sortOrder: e.target.value,
                                            }))
                                        }
                                        className="w-20 bg-surfaceDark text-primaryWhite p-1.5 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <label className="inline-flex items-center gap-2 cursor-pointer text-primaryWhite">
                                        <input
                                            type="checkbox"
                                            checked={form.isFeatured}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    isFeatured: e.target.checked,
                                                }))
                                            }
                                            className="accent-primaryYellow"
                                        />
                                        Featured on Home
                                    </label>

                                    <label className="inline-flex items-center gap-2 cursor-pointer text-primaryWhite">
                                        <input
                                            type="checkbox"
                                            checked={form.isPublished}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    isPublished: e.target.checked,
                                                }))
                                            }
                                            className="accent-primaryYellow"
                                        />
                                        Published
                                    </label>
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="flex items-center justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    className="px-4 py-2 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:text-primaryWhite"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving || Boolean(uploadingField)}
                                    className="px-5 py-2 bg-primaryYellow text-background font-bold border-2 border-primaryYellow shadow-brutal-sm disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                        ? "Save Changes"
                                        : "Add to Hall of Fame"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Crop Modal */}
            {cropTarget && (
                <ImageCropModal
                    file={cropTarget.file}
                    defaultAspect={cropTarget.aspect}
                    onCancel={() => setCropTarget(null)}
                    onConfirm={uploadCroppedFile}
                />
            )}

            {/* Items List */}
            {filteredItems.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <RocketLaunch size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No student works found.
                    </p>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                    >
                        + Add First Student Work
                    </button>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filteredItems.map((item) => (
                        <article
                            key={item.id}
                            className="bg-surface border-2 border-primaryWhite/60 hover:border-primaryYellow p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
                        >
                            <div className="flex items-start gap-4 min-w-0 flex-1">
                                {item.coverImage ? (
                                    <img
                                        src={item.coverImage}
                                        alt={item.title}
                                        className="w-24 h-16 object-cover border border-primaryWhite/40 shrink-0 hidden sm:block"
                                    />
                                ) : (
                                    <div className="w-24 h-16 bg-surfaceDark border border-primaryWhite/20 shrink-0 hidden sm:flex items-center justify-center text-primaryYellow">
                                        <RocketLaunch size={22} />
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-primaryYellow text-background">
                                            #{item.category}
                                        </span>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-surfaceDark text-secondaryWhite border border-primaryWhite/25">
                                            {item.originType}
                                        </span>
                                        {item.awardBadge && (
                                            <span className="text-[10px] font-semibold px-2 py-0.5 bg-surfaceDark text-primaryYellow border border-primaryYellow/50">
                                                ★ {item.awardBadge}
                                            </span>
                                        )}
                                        <span className="text-[10px] text-secondaryWhite">
                                            Order: {item.sortOrder}
                                        </span>
                                    </div>

                                    <h3 className="text-primaryWhite font-bold text-sm sm:text-base line-clamp-1">
                                        {item.title}
                                    </h3>

                                    <p className="text-xs text-primaryYellow mt-0.5">
                                        {item.studentName}
                                        {item.studentClass ? ` — ${item.studentClass}` : ""}
                                    </p>

                                    {item.techStack.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                                            {item.techStack.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="text-[10px] text-secondaryWhite bg-surfaceDark px-1.5 py-0.5 border border-primaryWhite/20"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                                <button
                                    type="button"
                                    disabled={busyId === item.id}
                                    onClick={() => handleToggleField(item, "isFeatured")}
                                    title="Toggle Featured on Home"
                                    className={`px-2.5 py-1.5 text-xs font-semibold border inline-flex items-center gap-1 ${
                                        item.isFeatured
                                            ? "bg-primaryYellow/15 border-primaryYellow text-primaryYellow"
                                            : "bg-surfaceDark border-primaryWhite/30 text-secondaryWhite"
                                    }`}
                                >
                                    <Star
                                        size={13}
                                        weight={item.isFeatured ? "fill" : "regular"}
                                    />
                                    Home
                                </button>

                                <button
                                    type="button"
                                    disabled={busyId === item.id}
                                    onClick={() => handleToggleField(item, "isPublished")}
                                    title="Toggle Published"
                                    className={`px-2.5 py-1.5 text-xs font-semibold border inline-flex items-center gap-1 ${
                                        item.isPublished
                                            ? "bg-surfaceDark border-primaryWhite/40 text-primaryWhite"
                                            : "bg-surfaceDark border-primaryWhite/20 text-secondaryWhite/60"
                                    }`}
                                >
                                    {item.isPublished ? <Eye size={13} /> : <EyeSlash size={13} />}
                                    {item.isPublished ? "Visible" : "Hidden"}
                                </button>

                                {item.repoUrl && (
                                    <a
                                        href={item.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                        title="Source Repo"
                                    >
                                        <GitBranch size={14} />
                                    </a>
                                )}

                                <button
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                >
                                    <NotePencil size={14} />
                                    Edit
                                </button>

                                {confirmDeleteId === item.id ? (
                                    <div className="inline-flex items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={busyId === item.id}
                                            onClick={() => handleDelete(item.id)}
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
                                        onClick={() => setConfirmDeleteId(item.id)}
                                        className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-red-400 hover:text-red-400"
                                        title="Delete"
                                    >
                                        <Trash size={14} />
                                    </button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HallOfFameManager;
