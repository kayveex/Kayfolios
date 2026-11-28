"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowSquareOut,
    Eye,
    EyeSlash,
    FolderSimple,
    MagnifyingGlass,
    NotePencil,
    Plus,
    Trash,
    UploadSimple,
    X,
} from "@phosphor-icons/react";
import ImageCropModal from "./ImageCropModal";

const EMPTY_FORM = {
    name: "",
    description: "",
    technologies: "",
    image: "",
    url: "",
    sortOrder: 0,
    isFeatured: true,
};

const ProjectsManager = ({ projects, setProjects }) => {
    const router = useRouter();
    const fileInputRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [cropFile, setCropFile] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const filteredProjects = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return projects;
        return projects.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                p.technologies.some((t) => t.toLowerCase().includes(q))
        );
    }, [projects, searchQuery]);

    const openCreate = () => {
        setEditingId(null);
        setForm({ ...EMPTY_FORM, sortOrder: projects.length + 1 });
        setErrorMsg("");
        setShowForm(true);
    };

    const openEdit = (project) => {
        setEditingId(project.id);
        setForm({
            name: project.name || "",
            description: project.description || "",
            technologies: Array.isArray(project.technologies)
                ? project.technologies.join(", ")
                : "",
            image: project.image || "",
            url: project.url || "",
            sortOrder: project.sortOrder ?? 0,
            isFeatured: Boolean(project.isFeatured),
        });
        setErrorMsg("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setErrorMsg("");
    };

    const handleImageUpload = (e) => {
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
                setErrorMsg(data.error || "Failed to upload image.");
                return;
            }
            setForm((prev) => ({ ...prev, image: data.url }));
        } catch {
            setErrorMsg("Network error while uploading image.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) {
            setErrorMsg("Project name is required.");
            return;
        }

        setSaving(true);
        setErrorMsg("");

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            technologies: form.technologies
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            image: form.image.trim(),
            url: form.url.trim(),
            sortOrder: Number(form.sortOrder) || 0,
            isFeatured: Boolean(form.isFeatured),
        };

        try {
            const endpoint = editingId
                ? `/api/admin/projects/${editingId}`
                : "/api/admin/projects";
            const method = editingId ? "PATCH" : "POST";

            const res = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "Failed to save project.");
                return;
            }

            if (editingId) {
                setProjects((prev) =>
                    prev
                        .map((p) => (p.id === editingId ? data.project : p))
                        .sort((a, b) => a.sortOrder - b.sortOrder || b.id - a.id)
                );
            } else {
                setProjects((prev) =>
                    [...prev, data.project].sort(
                        (a, b) => a.sortOrder - b.sortOrder || b.id - a.id
                    )
                );
            }

            closeForm();
            router.refresh();
        } catch {
            setErrorMsg("Network error while saving project.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleFeatured = async (project) => {
        setBusyId(project.id);
        try {
            const res = await fetch(`/api/admin/projects/${project.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isFeatured: !project.isFeatured }),
            });
            if (res.ok) {
                const { project: updated } = await res.json();
                setProjects((prev) =>
                    prev.map((p) => (p.id === project.id ? updated : p))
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
            const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
            if (res.ok) {
                setProjects((prev) => prev.filter((p) => p.id !== id));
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
                        placeholder="Search projects by name, tech, or description..."
                        className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                    />
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <Link
                        href="/projects"
                        target="_blank"
                        className="px-3 py-2 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                    >
                        <span>View Page</span>
                        <ArrowSquareOut size={14} />
                    </Link>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-3.5 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150 inline-flex items-center gap-1.5"
                    >
                        <Plus size={15} weight="bold" />
                        Add Project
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
                            {editingId ? "Edit Project" : "Add New Project"}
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
                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Project Name *
                            </span>
                            <input
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, name: e.target.value }))
                                }
                                placeholder="e.g. Foodbless App - Dicoding Capstone"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Repository / Live URL
                            </span>
                            <input
                                type="url"
                                value={form.url}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, url: e.target.value }))
                                }
                                placeholder="https://github.com/..."
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-xs md:col-span-2">
                            <span className="text-primaryWhite font-semibold">
                                Description
                            </span>
                            <textarea
                                rows={2}
                                value={form.description}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                                placeholder="Short summary of what the project does..."
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none resize-y"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Technologies (comma-separated)
                            </span>
                            <input
                                type="text"
                                value={form.technologies}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        technologies: e.target.value,
                                    }))
                                }
                                placeholder="NextJS, ExpressJS, MySQL"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <div className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Cover Image URL or Upload
                            </span>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={form.image}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            image: e.target.value,
                                        }))
                                    }
                                    placeholder="/assets/FoodBless.png or /api/media/..."
                                    className="flex-1 min-w-0 bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                />
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    disabled={uploading}
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-3 py-2 bg-surfaceDark border border-primaryYellow text-primaryYellow hover:bg-primaryYellow hover:text-background font-semibold inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                                >
                                    <UploadSimple size={14} weight="bold" />
                                    {uploading ? "..." : "Upload"}
                                </button>
                            </div>
                        </div>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Display Order (smaller = first)
                            </span>
                            <input
                                type="number"
                                value={form.sortOrder}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        sortOrder: e.target.value,
                                    }))
                                }
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <div className="flex items-end pb-1">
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
                                <span>Show on Home (Top Projects)</span>
                            </label>
                        </div>
                    </div>

                    {form.image && (
                        <div className="flex items-center gap-3 pt-1">
                            <img
                                src={form.image}
                                alt="Preview"
                                className="w-28 h-16 object-cover border border-primaryWhite/40 bg-surfaceDark"
                            />
                            <span className="text-[11px] text-secondaryWhite">
                                Image preview
                            </span>
                        </div>
                    )}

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
                                ? "Update Project"
                                : "Save Project"}
                        </button>
                    </div>
                </form>
            )}

            {/* Projects List */}
            {filteredProjects.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <FolderSimple size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No projects found.
                    </p>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                    >
                        + Add First Project
                    </button>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filteredProjects.map((project) => (
                        <article
                            key={project.id}
                            className="bg-surface border-2 border-primaryWhite/60 hover:border-primaryYellow p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
                        >
                            <div className="flex items-start gap-4 min-w-0 flex-1">
                                {project.image ? (
                                    <img
                                        src={project.image}
                                        alt={project.name}
                                        className="w-24 h-16 object-cover border border-primaryWhite/40 shrink-0 hidden sm:block bg-surfaceDark"
                                    />
                                ) : (
                                    <div className="w-24 h-16 bg-surfaceDark border border-primaryWhite/20 shrink-0 hidden sm:flex items-center justify-center text-primaryYellow font-bold text-[11px]">
                                        PROJECT
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <span
                                            className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${
                                                project.isFeatured
                                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30"
                                            }`}
                                        >
                                            {project.isFeatured ? "Visible on Home" : "Hidden"}
                                        </span>
                                        <span className="text-[11px] text-secondaryWhite">
                                            Order: #{project.sortOrder}
                                        </span>
                                    </div>

                                    <h3 className="text-primaryWhite font-bold text-sm sm:text-base line-clamp-1">
                                        {project.name}
                                    </h3>

                                    {project.description && (
                                        <p className="text-xs text-secondaryWhite line-clamp-1 mt-0.5">
                                            {project.description}
                                        </p>
                                    )}

                                    {project.technologies.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                            {project.technologies.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="text-[10px] text-primaryYellow bg-surfaceDark px-1.5 py-0.5 border border-primaryYellow/40"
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
                                    onClick={() => openEdit(project)}
                                    className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                >
                                    <NotePencil size={14} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    disabled={busyId === project.id}
                                    onClick={() => handleToggleFeatured(project)}
                                    title={
                                        project.isFeatured
                                            ? "Hide from Home"
                                            : "Show on Home"
                                    }
                                    className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    {project.isFeatured ? (
                                        <>
                                            <EyeSlash size={14} />
                                            Hide
                                        </>
                                    ) : (
                                        <>
                                            <Eye size={14} />
                                            Show
                                        </>
                                    )}
                                </button>

                                {project.url && (
                                    <a
                                        href={project.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title="Open Project URL"
                                        className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                    >
                                        <ArrowSquareOut size={15} />
                                    </a>
                                )}

                                {confirmDeleteId === project.id ? (
                                    <div className="inline-flex items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={busyId === project.id}
                                            onClick={() => handleDelete(project.id)}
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
                                        title="Delete Project"
                                        onClick={() => setConfirmDeleteId(project.id)}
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
        </div>
    );
};

export default ProjectsManager;
