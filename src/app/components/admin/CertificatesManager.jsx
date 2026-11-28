"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowSquareOut,
    Calendar,
    Certificate,
    Eye,
    EyeSlash,
    MagnifyingGlass,
    NotePencil,
    Plus,
    Trash,
    UploadSimple,
    X,
} from "@phosphor-icons/react";
import ImageCropModal from "./ImageCropModal";

const CATEGORY_PRESETS = [
    "Certification",
    "Teaching",
    "WebDev",
    "Coaching",
    "Cloud",
    "AI",
];

const EMPTY_FORM = {
    title: "",
    issuer: "",
    issuedDate: "",
    category: "Certification",
    credentialId: "",
    credentialUrl: "",
    description: "",
    image: "",
    sortOrder: 0,
    isFeatured: true,
};

const CertificatesManager = ({ certificates, setCertificates }) => {
    const router = useRouter();
    const fileInputRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [cropFile, setCropFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    const filteredCerts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return certificates;
        return certificates.filter(
            (c) =>
                c.title.toLowerCase().includes(q) ||
                c.issuer.toLowerCase().includes(q) ||
                c.category.toLowerCase().includes(q) ||
                c.credentialId.toLowerCase().includes(q) ||
                c.issuedDate.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q)
        );
    }, [certificates, searchQuery]);

    const openCreate = () => {
        setEditingId(null);
        setForm({ ...EMPTY_FORM, sortOrder: certificates.length + 1 });
        setErrorMsg("");
        setShowForm(true);
    };

    const openEdit = (cert) => {
        setEditingId(cert.id);
        setForm({
            title: cert.title || "",
            issuer: cert.issuer || "",
            issuedDate: cert.issuedDate || "",
            category: cert.category || "Certification",
            credentialId: cert.credentialId || "",
            credentialUrl: cert.credentialUrl || "",
            description: cert.description || "",
            image: cert.image || "",
            sortOrder: cert.sortOrder ?? 0,
            isFeatured: Boolean(cert.isFeatured),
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
                setErrorMsg(data.error || "Failed to upload certificate image.");
                return;
            }
            setForm((prev) => ({ ...prev, image: data.url }));
        } catch {
            setErrorMsg("Network error while uploading certificate image.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            setErrorMsg("Certificate title is required.");
            return;
        }

        setSaving(true);
        setErrorMsg("");

        const payload = {
            title: form.title.trim(),
            issuer: form.issuer.trim(),
            issuedDate: form.issuedDate.trim(),
            category: form.category.trim() || "Certification",
            credentialId: form.credentialId.trim(),
            credentialUrl: form.credentialUrl.trim(),
            description: form.description.trim(),
            image: form.image.trim(),
            sortOrder: Number(form.sortOrder) || 0,
            isFeatured: Boolean(form.isFeatured),
        };

        try {
            const endpoint = editingId
                ? `/api/admin/certificates/${editingId}`
                : "/api/admin/certificates";
            const method = editingId ? "PATCH" : "POST";

            const res = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                setErrorMsg(data.error || "Failed to save certificate.");
                return;
            }

            if (editingId) {
                setCertificates((prev) =>
                    prev
                        .map((c) => (c.id === editingId ? data.certificate : c))
                        .sort((a, b) => a.sortOrder - b.sortOrder || b.id - a.id)
                );
            } else {
                setCertificates((prev) =>
                    [...prev, data.certificate].sort(
                        (a, b) => a.sortOrder - b.sortOrder || b.id - a.id
                    )
                );
            }

            closeForm();
            router.refresh();
        } catch {
            setErrorMsg("Network error while saving certificate.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleFeatured = async (cert) => {
        setBusyId(cert.id);
        try {
            const res = await fetch(`/api/admin/certificates/${cert.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isFeatured: !cert.isFeatured }),
            });
            if (res.ok) {
                const { certificate: updated } = await res.json();
                setCertificates((prev) =>
                    prev.map((item) => (item.id === cert.id ? updated : item))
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
            const res = await fetch(`/api/admin/certificates/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setCertificates((prev) => prev.filter((c) => c.id !== id));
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
                    defaultAspect="4:3"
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
                        placeholder="Search certificates by title, issuer, category, or ID..."
                        className="w-full bg-surfaceDark text-primaryWhite text-xs sm:text-sm pl-9 pr-4 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                    />
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                    <Link
                        href="/certificates"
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
                        Add Certificate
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
                            {editingId ? "Edit Certificate" : "Add New Certificate"}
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
                                Certificate Title *
                            </span>
                            <input
                                type="text"
                                required
                                value={form.title}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, title: e.target.value }))
                                }
                                placeholder="e.g. Full-Stack Web Development Certification"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Issuing Organization
                            </span>
                            <input
                                type="text"
                                value={form.issuer}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, issuer: e.target.value }))
                                }
                                placeholder="e.g. Dicoding Indonesia / Google / Kemendikbud"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Issued Date
                            </span>
                            <input
                                type="text"
                                value={form.issuedDate}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        issuedDate: e.target.value,
                                    }))
                                }
                                placeholder="e.g. Nov 2025"
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                            />
                        </label>

                        <div className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">Category</span>
                            <input
                                type="text"
                                value={form.category}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        category: e.target.value,
                                    }))
                                }
                                placeholder="Certification"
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

                        <div className="flex flex-col gap-4">
                            <label className="flex flex-col gap-1.5 text-xs">
                                <span className="text-primaryWhite font-semibold">
                                    Credential ID (Optional)
                                </span>
                                <input
                                    type="text"
                                    value={form.credentialId}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            credentialId: e.target.value,
                                        }))
                                    }
                                    placeholder="e.g. CERT-2026-001"
                                    className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none"
                                />
                            </label>
                        </div>

                        <label className="flex flex-col gap-1.5 text-xs md:col-span-2">
                            <span className="text-primaryWhite font-semibold">
                                Credential Verification URL (Optional)
                            </span>
                            <input
                                type="url"
                                value={form.credentialUrl}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        credentialUrl: e.target.value,
                                    }))
                                }
                                placeholder="https://www.dicoding.com/certificates/..."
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
                                placeholder="Skills covered, competencies, or achievement notes..."
                                className="bg-surfaceDark text-primaryWhite px-3 py-2 border border-primaryWhite/30 focus:border-primaryYellow focus:outline-none resize-y"
                            />
                        </label>

                        <div className="flex flex-col gap-1.5 text-xs">
                            <span className="text-primaryWhite font-semibold">
                                Certificate Image URL or Upload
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
                                    placeholder="/assets/... or /api/media/..."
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

                        <div className="flex items-end pb-1 md:col-span-2">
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
                                <span>Show on Home (My Certificate)</span>
                            </label>
                        </div>
                    </div>

                    {form.image && (
                        <div className="flex items-center gap-3 pt-1">
                            <img
                                src={form.image}
                                alt="Preview"
                                className="w-28 h-20 object-cover border border-primaryWhite/40 bg-surfaceDark"
                            />
                            <span className="text-[11px] text-secondaryWhite">
                                Certificate preview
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
                                ? "Update Certificate"
                                : "Save Certificate"}
                        </button>
                    </div>
                </form>
            )}

            {/* Certificates List */}
            {filteredCerts.length === 0 ? (
                <div className="bg-surface border-2 border-primaryWhite/30 p-12 text-center flex flex-col items-center gap-4">
                    <Certificate size={32} className="text-primaryYellow" />
                    <p className="text-primaryWhite text-sm font-semibold">
                        No certificates found.
                    </p>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 bg-primaryYellow text-background font-bold text-xs border-2 border-primaryYellow shadow-brutal-sm"
                    >
                        + Add First Certificate
                    </button>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {filteredCerts.map((cert) => (
                        <article
                            key={cert.id}
                            className="bg-surface border-2 border-primaryWhite/60 hover:border-primaryYellow p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
                        >
                            <div className="flex items-start gap-4 min-w-0 flex-1">
                                {cert.image ? (
                                    <img
                                        src={cert.image}
                                        alt={cert.title}
                                        className="w-24 h-16 object-cover border border-primaryWhite/40 shrink-0 hidden sm:block bg-surfaceDark"
                                    />
                                ) : (
                                    <div className="w-24 h-16 bg-surfaceDark border border-primaryWhite/20 shrink-0 hidden sm:flex items-center justify-center text-primaryYellow">
                                        <Certificate size={24} />
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <span
                                            className={`text-[10px] font-bold uppercase px-2 py-0.5 border ${
                                                cert.isFeatured
                                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30"
                                            }`}
                                        >
                                            {cert.isFeatured ? "Visible on Home" : "Hidden"}
                                        </span>
                                        <span className="text-[10px] text-primaryYellow bg-surfaceDark px-1.5 py-0.5 border border-primaryYellow/40">
                                            #{cert.category}
                                        </span>
                                        {cert.issuedDate && (
                                            <span className="text-[11px] text-secondaryWhite inline-flex items-center gap-1">
                                                <Calendar size={12} className="text-primaryYellow" />
                                                {cert.issuedDate}
                                            </span>
                                        )}
                                        <span className="text-[11px] text-secondaryWhite">
                                            Order: #{cert.sortOrder}
                                        </span>
                                    </div>

                                    <h3 className="text-primaryWhite font-bold text-sm sm:text-base line-clamp-1">
                                        {cert.title}
                                    </h3>

                                    {(cert.issuer || cert.credentialId) && (
                                        <p className="text-[11px] text-primaryYellow font-medium line-clamp-1 mt-0.5">
                                            {[cert.issuer, cert.credentialId]
                                                .filter(Boolean)
                                                .join(" • ID: ")}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                                <button
                                    type="button"
                                    onClick={() => openEdit(cert)}
                                    className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                                >
                                    <NotePencil size={14} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    disabled={busyId === cert.id}
                                    onClick={() => handleToggleFeatured(cert)}
                                    title={
                                        cert.isFeatured ? "Hide from Home" : "Show on Home"
                                    }
                                    className="px-3 py-1.5 text-xs font-semibold bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    {cert.isFeatured ? (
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

                                {cert.credentialUrl && (
                                    <a
                                        href={cert.credentialUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title="Open Credential URL"
                                        className="p-1.5 bg-surfaceDark border border-primaryWhite/40 text-secondaryWhite hover:border-primaryYellow hover:text-primaryYellow"
                                    >
                                        <ArrowSquareOut size={15} />
                                    </a>
                                )}

                                {confirmDeleteId === cert.id ? (
                                    <div className="inline-flex items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={busyId === cert.id}
                                            onClick={() => handleDelete(cert.id)}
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
                                        title="Delete Certificate"
                                        onClick={() => setConfirmDeleteId(cert.id)}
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

export default CertificatesManager;
