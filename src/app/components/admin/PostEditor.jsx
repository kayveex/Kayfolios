"use client";
/* eslint-disable @next/next/no-img-element */

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    CheckCircle,
    Eye,
    FloppyDisk,
    GearSix,
    PaperPlaneTilt,
    UploadSimple,
    X,
} from "@phosphor-icons/react";
import TiptapEditor from "./TiptapEditor";
import ImageCropModal from "./ImageCropModal";

function toSlug(text) {
    return (text || "")
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

function toDateInputValue(isoString) {
    if (!isoString) {
        const now = new Date();
        return now.toISOString().slice(0, 10);
    }
    return new Date(isoString).toISOString().slice(0, 10);
}

const PostEditor = ({ mode = "create", initialPost = null }) => {
    const router = useRouter();
    const coverFileRef = useRef(null);

    const [postId, setPostId] = useState(initialPost?.id || null);
    const [title, setTitle] = useState(initialPost?.title || "");
    const [slug, setSlug] = useState(initialPost?.slug || "");
    const [slugEdited, setSlugEdited] = useState(Boolean(initialPost?.slug));
    const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
    const [content, setContent] = useState(initialPost?.content || "");
    const [coverImage, setCoverImage] = useState(initialPost?.coverImage || "");
    const [tags, setTags] = useState(initialPost?.tags || []);
    const [tagInput, setTagInput] = useState("");
    const [status, setStatus] = useState(initialPost?.status || "draft");
    const [publishedDate, setPublishedDate] = useState(
        toDateInputValue(initialPost?.publishedAt || initialPost?.date)
    );
    const { wordCount, estimatedReadTime } = useMemo(() => {
        const plain = (content || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/&nbsp;/gi, " ")
            .replace(/\s+/g, " ")
            .trim();
        const words = plain ? plain.split(" ").length : 0;
        const minutes = Math.max(1, Math.ceil(words / 200));
        return {
            wordCount: words,
            estimatedReadTime: `${minutes} min read`,
        };
    }, [content]);
    const [cropFile, setCropFile] = useState(null);

    const [previewOpen, setPreviewOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", message: "" });

    const handleTitleChange = (val) => {
        setTitle(val);
        if (!slugEdited && mode === "create") {
            setSlug(toSlug(val));
        }
    };

    const addTag = (raw) => {
        const cleaned = raw.trim().toLowerCase().replace(/^#/, "");
        if (cleaned && !tags.includes(cleaned)) {
            setTags((prev) => [...prev, cleaned]);
        }
        setTagInput("");
    };

    const handleTagKeyDown = (e) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(tagInput);
        }
    };

    const removeTag = (tagToRemove) => {
        setTags((prev) => prev.filter((t) => t !== tagToRemove));
    };

    const handleCoverUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFeedback({ type: "", message: "" });
        setCropFile(file);
        e.target.value = "";
    };

    const uploadCroppedCover = async (fileToUpload) => {
        setCropFile(null);
        setUploadingCover(true);
        setFeedback({ type: "", message: "" });

        try {
            const formData = new FormData();
            formData.append("file", fileToUpload);
            const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
            const data = await res.json();
            if (!res.ok) {
                setFeedback({ type: "error", message: data.error || "Cover upload failed." });
            } else {
                setCoverImage(data.url);
            }
        } catch {
            setFeedback({ type: "error", message: "Failed to upload cover image." });
        } finally {
            setUploadingCover(false);
        }
    };

    const savePost = async (targetStatus) => {
        if (!title.trim()) {
            setFeedback({ type: "error", message: "Post title cannot be empty." });
            return;
        }

        setSaving(true);
        setFeedback({ type: "", message: "" });

        const payload = {
            title: title.trim(),
            slug: (slug || toSlug(title)).trim(),
            excerpt: excerpt.trim(),
            content,
            coverImage: coverImage.trim() || null,
            tags,
            status: targetStatus,
            publishedAt: publishedDate ? new Date(`${publishedDate}T10:00:00Z`).toISOString() : null,
        };

        try {
            const endpoint = postId ? `/api/admin/posts/${postId}` : "/api/admin/posts";
            const method = postId ? "PATCH" : "POST";

            const res = await fetch(endpoint, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) {
                setFeedback({ type: "error", message: data.error || "Failed to save post." });
                setSaving(false);
                return;
            }

            setStatus(data.post.status);
            setSlug(data.post.slug);
            setSlugEdited(true);
            setFeedback({
                type: "success",
                message:
                    data.post.status === "published"
                        ? "Article published successfully!"
                        : "Draft saved successfully.",
            });

            if (!postId && data.post?.id) {
                setPostId(data.post.id);
                router.replace(`/admin/posts/${data.post.id}/edit`);
            } else {
                router.refresh();
            }
        } catch {
            setFeedback({ type: "error", message: "Connection error while saving." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {cropFile && (
                <ImageCropModal
                    file={cropFile}
                    defaultAspect="16:9"
                    onConfirm={uploadCroppedCover}
                    onCancel={() => setCropFile(null)}
                />
            )}
            {/* Blogger Top Action Bar */}
            <header className="sticky top-0 z-30 bg-surface border-b-2 border-primaryYellow px-4 sm:px-6 py-3">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                        <Link
                            href="/admin"
                            title="Back to Dashboard"
                            className="p-2 bg-surfaceDark border-2 border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow transition-colors shrink-0"
                        >
                            <ArrowLeft size={18} />
                        </Link>

                        <input
                            type="text"
                            value={title}
                            onChange={(e) => handleTitleChange(e.target.value)}
                            placeholder="Post title..."
                            className="w-full bg-transparent text-primaryWhite placeholder:text-secondaryWhite/60 text-base sm:text-xl font-bold border-b-2 border-primaryWhite/20 focus:border-primaryYellow focus:outline-none py-1"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            className={`text-[11px] font-bold uppercase px-2.5 py-1 border ${
                                status === "published"
                                    ? "bg-primaryYellow/20 text-primaryYellow border-primaryYellow"
                                    : "bg-surfaceDark text-secondaryWhite border-primaryWhite/30"
                            }`}
                        >
                            {status === "published" ? "Published" : "Draft"}
                        </span>

                        <button
                            type="button"
                            onClick={() => setPreviewOpen((prev) => !prev)}
                            className="px-3 py-2 text-xs font-semibold bg-surfaceDark border-2 border-primaryWhite/40 text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5"
                        >
                            <Eye size={15} />
                            <span className="hidden sm:inline">
                                {previewOpen ? "Close Preview" : "Preview"}
                            </span>
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => savePost("draft")}
                            className="px-3 py-2 text-xs font-semibold bg-surfaceDark border-2 border-primaryWhite text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                            <FloppyDisk size={15} />
                            Save Draft
                        </button>

                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => savePost("published")}
                            className="px-4 py-2 text-xs font-bold bg-primaryYellow text-background border-2 border-primaryYellow shadow-brutal-sm hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform duration-150 inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                            <PaperPlaneTilt size={15} weight="bold" />
                            {saving
                                ? "Saving..."
                                : status === "published"
                                  ? "Update"
                                  : "Publish"}
                        </button>

                        <button
                            type="button"
                            onClick={() => setSettingsOpen((prev) => !prev)}
                            title="Toggle Post Settings"
                            className={`p-2 border-2 transition-colors lg:hidden ${
                                settingsOpen
                                    ? "bg-primaryYellow text-background border-primaryYellow"
                                    : "bg-surfaceDark text-primaryWhite border-primaryWhite/40"
                            }`}
                        >
                            <GearSix size={17} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Feedback Banner */}
            {feedback.message && (
                <div
                    className={`px-6 py-2.5 text-xs font-medium border-b ${
                        feedback.type === "error"
                            ? "bg-red-950/60 text-red-300 border-red-400/50"
                            : "bg-primaryYellow/15 text-primaryYellow border-primaryYellow/40"
                    }`}
                >
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                        <span className="inline-flex items-center gap-2">
                            {feedback.type === "success" && <CheckCircle size={16} weight="fill" />}
                            {feedback.message}
                            {feedback.type === "success" && status === "published" && slug && (
                                <Link
                                    href={`/blog/${slug}`}
                                    target="_blank"
                                    className="underline font-bold ml-2"
                                >
                                    View on Blog ↗
                                </Link>
                            )}
                        </span>
                        <button
                            type="button"
                            onClick={() => setFeedback({ type: "", message: "" })}
                            className="hover:opacity-75"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>
            )}

            {/* Main Workspace */}
            <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
                {/* Editor OR Preview */}
                {previewOpen ? (
                    <section className="bg-surface border-2 border-primaryWhite p-6 sm:p-10 shadow-brutal">
                        <div className="flex items-center justify-between border-b border-primaryWhite/20 pb-4 mb-6">
                            <span className="text-xs font-bold uppercase tracking-wider bg-primaryYellow text-background px-2.5 py-0.5">
                                Preview Mode
                            </span>
                            <button
                                type="button"
                                onClick={() => setPreviewOpen(false)}
                                className="text-xs text-secondaryWhite hover:text-primaryYellow"
                            >
                                Back to Editor
                            </button>
                        </div>

                        {coverImage && (
                            <img
                                src={coverImage}
                                alt={title || "Cover preview"}
                                className="w-full max-h-[360px] object-cover border-2 border-primaryWhite mb-6"
                            />
                        )}

                        <h1 className="text-2xl sm:text-4xl font-bold text-primaryWhite mb-4">
                            {title || "Untitled"}
                        </h1>

                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-6">
                                {tags.map((t) => (
                                    <span
                                        key={t}
                                        className="text-xs font-semibold bg-primaryYellow text-background px-2 py-0.5"
                                    >
                                        #{t}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div
                            className="prose prose-invert prose-kayfolios max-w-none
                            prose-headings:text-primaryWhite prose-p:text-secondaryWhite prose-p:leading-[1.85]"
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                    </section>
                ) : (
                    <TiptapEditor value={content} onChange={setContent} />
                )}

                {/* Right Sidebar — Blogger "Post Settings" */}
                <aside
                    className={`${
                        settingsOpen ? "flex" : "hidden lg:flex"
                    } flex-col gap-5 bg-surface border-2 border-primaryWhite/60 p-5 shadow-brutal`}
                >
                    <div className="flex items-center justify-between border-b border-primaryWhite/20 pb-3">
                        <h2 className="text-sm font-bold text-primaryWhite flex items-center gap-2">
                            <GearSix size={16} className="text-primaryYellow" />
                            Post Settings
                        </h2>
                        <span className="text-[11px] text-secondaryWhite">Metadata</span>
                    </div>

                    {/* Labels / Tags */}
                    <div>
                        <label className="block text-xs font-semibold text-primaryWhite mb-1.5">
                            Labels / Tags
                        </label>
                        <div className="flex gap-1.5">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleTagKeyDown}
                                placeholder="nextjs, react (Enter)"
                                className="flex-1 bg-surfaceDark text-primaryWhite text-xs px-3 py-2 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => addTag(tagInput)}
                                className="px-3 py-2 bg-surfaceDark border border-primaryYellow text-primaryYellow text-xs font-bold hover:bg-primaryYellow hover:text-background"
                            >
                                +
                            </button>
                        </div>
                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1 text-[11px] bg-surfaceDark text-primaryYellow border border-primaryYellow/60 px-2 py-0.5"
                                    >
                                        #{tag}
                                        <button
                                            type="button"
                                            onClick={() => removeTag(tag)}
                                            aria-label={`Remove tag ${tag}`}
                                            className="hover:text-primaryWhite"
                                        >
                                            <X size={11} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Permalink / Slug */}
                    <div>
                        <label
                            htmlFor="post-slug"
                            className="block text-xs font-semibold text-primaryWhite mb-1.5"
                        >
                            Permalink (Slug)
                        </label>
                        <input
                            id="post-slug"
                            type="text"
                            value={slug}
                            onChange={(e) => {
                                setSlugEdited(true);
                                setSlug(toSlug(e.target.value));
                            }}
                            placeholder="your-article-slug"
                            className="w-full bg-surfaceDark text-primaryWhite text-xs px-3 py-2 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                        />
                        <p className="text-[11px] text-secondaryWhite mt-1 break-all">
                            /blog/<span className="text-primaryYellow">{slug || "slug"}</span>
                        </p>
                    </div>

                    {/* Excerpt */}
                    <div>
                        <label
                            htmlFor="post-excerpt"
                            className="block text-xs font-semibold text-primaryWhite mb-1.5"
                        >
                            Search Description (Excerpt)
                        </label>
                        <textarea
                            id="post-excerpt"
                            rows={3}
                            value={excerpt}
                            onChange={(e) => setExcerpt(e.target.value)}
                            placeholder="Short summary for blog cards & SEO..."
                            className="w-full bg-surfaceDark text-primaryWhite text-xs px-3 py-2 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none resize-y"
                        />
                    </div>

                    {/* Cover Image */}
                    <div>
                        <label className="block text-xs font-semibold text-primaryWhite mb-1.5">
                            Cover Image
                        </label>
                        <div className="flex flex-col gap-2">
                            <input
                                type="text"
                                value={coverImage}
                                onChange={(e) => setCoverImage(e.target.value)}
                                placeholder="/assets/head_pic.png or URL..."
                                className="w-full bg-surfaceDark text-primaryWhite text-xs px-3 py-2 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                            />
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={uploadingCover}
                                    onClick={() => coverFileRef.current?.click()}
                                    className="flex-1 py-1.5 px-3 bg-surfaceDark border border-primaryWhite/40 text-xs text-primaryWhite hover:border-primaryYellow hover:text-primaryYellow inline-flex items-center justify-center gap-1.5"
                                >
                                    <UploadSimple size={14} />
                                    {uploadingCover ? "Uploading..." : "Upload Image"}
                                </button>
                                {coverImage && (
                                    <button
                                        type="button"
                                        onClick={() => setCoverImage("")}
                                        className="py-1.5 px-2.5 bg-surfaceDark border border-red-400/50 text-xs text-red-300 hover:bg-red-950/40"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                            <input
                                ref={coverFileRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                onChange={handleCoverUpload}
                                className="hidden"
                            />
                            {coverImage && (
                                <img
                                    src={coverImage}
                                    alt="Cover preview"
                                    className="w-full h-32 object-cover border border-primaryWhite/30 mt-1"
                                />
                            )}
                        </div>
                    </div>

                    {/* Published Date */}
                    <div>
                        <label
                            htmlFor="post-date"
                            className="block text-xs font-semibold text-primaryWhite mb-1.5"
                        >
                            Publish Date
                        </label>
                        <input
                            id="post-date"
                            type="date"
                            value={publishedDate}
                            onChange={(e) => setPublishedDate(e.target.value)}
                            className="w-full bg-surfaceDark text-primaryWhite text-xs px-3 py-2 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                        />
                    </div>

                    {/* Auto Read Time */}
                    <div className="bg-surfaceDark border border-primaryWhite/25 p-3 space-y-1">
                        <span className="block text-xs font-semibold text-primaryWhite">
                            Estimated Read Time
                        </span>
                        <p className="text-xs text-primaryYellow font-bold">
                            {estimatedReadTime}
                            <span className="text-secondaryWhite font-normal ml-2">
                                ({wordCount} {wordCount === 1 ? "word" : "words"})
                            </span>
                        </p>
                        <p className="text-[10px] text-secondaryWhite">
                            Automatically calculated (~200 words/min).
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default PostEditor;
