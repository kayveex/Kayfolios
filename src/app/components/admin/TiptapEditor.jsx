"use client";

import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
    ArrowClockwise,
    ArrowCounterClockwise,
    Code,
    CodeBlock,
    Image as ImageIcon,
    Link as LinkIcon,
    ListBullets,
    ListNumbers,
    Minus,
    Quotes,
    TextB,
    TextItalic,
    TextStrikethrough,
    TextUnderline,
    UploadSimple,
} from "@phosphor-icons/react";
import ImageCropModal from "./ImageCropModal";

function ToolbarButton({ active, onClick, title, disabled, children }) {
    return (
        <button
            type="button"
            title={title}
            aria-label={title}
            disabled={disabled}
            onClick={onClick}
            className={`px-2 py-1.5 text-xs font-semibold border transition-colors duration-100 inline-flex items-center gap-1 ${
                active
                    ? "bg-primaryYellow text-background border-primaryYellow"
                    : "bg-surfaceDark text-primaryWhite border-primaryWhite/20 hover:border-primaryYellow hover:text-primaryYellow"
            } disabled:opacity-40 disabled:pointer-events-none`}
        >
            {children}
        </button>
    );
}

const TiptapEditor = ({ value, onChange }) => {
    const [mode, setMode] = useState("visual"); // 'visual' | 'html'
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [linkPromptOpen, setLinkPromptOpen] = useState(false);
    const [linkUrl, setLinkUrl] = useState("");
    const [imgUrlPromptOpen, setImgUrlPromptOpen] = useState(false);
    const [imgUrl, setImgUrl] = useState("");
    const [cropFile, setCropFile] = useState(null);
    const fileInputRef = useRef(null);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
            }),
            Underline,
            LinkExtension.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: "text-primaryYellow underline",
                },
            }),
            ImageExtension.configure({
                HTMLAttributes: {
                    class: "border-2 border-primaryWhite/40 my-4 max-w-full h-auto",
                },
            }),
            Placeholder.configure({
                placeholder:
                    "Start writing your article here... (Supports headings, bold, lists, code blocks, and images)",
            }),
        ],
        content: value || "",
        editorProps: {
            attributes: {
                class:
                    "prose prose-invert prose-kayfolios max-w-none min-h-[420px] p-5 sm:p-7 focus:outline-none prose-headings:text-primaryWhite prose-p:text-secondaryWhite prose-p:leading-[1.8] prose-strong:text-primaryWhite prose-li:text-secondaryWhite",
            },
        },
        onUpdate: ({ editor: ed }) => {
            onChange(ed.getHTML());
        },
    });

    const switchMode = (targetMode) => {
        if (targetMode === mode) return;
        if (targetMode === "visual" && editor) {
            editor.commands.setContent(value || "", false);
        }
        setMode(targetMode);
    };

    const applyLink = (e) => {
        e.preventDefault();
        if (!editor) return;
        const trimmed = linkUrl.trim();
        if (!trimmed) {
            editor.chain().focus().unsetLink().run();
        } else {
            editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
        }
        setLinkUrl("");
        setLinkPromptOpen(false);
    };

    const insertImageFromUrl = (e) => {
        e.preventDefault();
        if (!editor || !imgUrl.trim()) return;
        editor.chain().focus().setImage({ src: imgUrl.trim() }).run();
        setImgUrl("");
        setImgUrlPromptOpen(false);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file || !editor) return;
        setUploadError("");
        setCropFile(file);
        e.target.value = "";
    };

    const uploadCroppedInline = async (fileToUpload) => {
        setCropFile(null);
        if (!editor) return;
        setUploadError("");
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("file", fileToUpload);
            const res = await fetch("/api/admin/upload", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            if (!res.ok) {
                setUploadError(data.error || "Upload failed.");
            } else {
                editor
                    .chain()
                    .focus()
                    .setImage({ src: data.url, alt: fileToUpload.name })
                    .run();
            }
        } catch {
            setUploadError("Failed to upload image.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-surface border-2 border-primaryWhite/80 shadow-brutal flex flex-col">
            {cropFile && (
                <ImageCropModal
                    file={cropFile}
                    defaultAspect="original"
                    onConfirm={uploadCroppedInline}
                    onCancel={() => setCropFile(null)}
                />
            )}
            {/* Blogger-style Toolbar */}
            <div className="bg-surfaceDark border-b-2 border-primaryWhite/30 p-2.5 flex flex-wrap items-center justify-between gap-2 sticky top-[64px] z-20">
                <div className="flex flex-wrap items-center gap-1.5">
                    {/* Compose / HTML Mode Switcher */}
                    <div className="flex border border-primaryWhite/30 mr-1">
                        <button
                            type="button"
                            onClick={() => switchMode("visual")}
                            className={`px-2.5 py-1.5 text-xs font-bold ${
                                mode === "visual"
                                    ? "bg-primaryYellow text-background"
                                    : "bg-background text-secondaryWhite hover:text-primaryWhite"
                            }`}
                        >
                            Visual
                        </button>
                        <button
                            type="button"
                            onClick={() => switchMode("html")}
                            className={`px-2.5 py-1.5 text-xs font-bold ${
                                mode === "html"
                                    ? "bg-primaryYellow text-background"
                                    : "bg-background text-secondaryWhite hover:text-primaryWhite"
                            }`}
                        >
                            HTML
                        </button>
                    </div>

                    {mode === "visual" && editor && (
                        <>
                            <ToolbarButton
                                title="Undo"
                                onClick={() => editor.chain().focus().undo().run()}
                                disabled={!editor.can().undo()}
                            >
                                <ArrowCounterClockwise size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Redo"
                                onClick={() => editor.chain().focus().redo().run()}
                                disabled={!editor.can().redo()}
                            >
                                <ArrowClockwise size={15} />
                            </ToolbarButton>

                            <span className="w-px h-5 bg-primaryWhite/20 mx-0.5" />

                            <ToolbarButton
                                title="Paragraph"
                                active={editor.isActive("paragraph")}
                                onClick={() => editor.chain().focus().setParagraph().run()}
                            >
                                P
                            </ToolbarButton>
                            <ToolbarButton
                                title="Heading 2"
                                active={editor.isActive("heading", { level: 2 })}
                                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                            >
                                H2
                            </ToolbarButton>
                            <ToolbarButton
                                title="Heading 3"
                                active={editor.isActive("heading", { level: 3 })}
                                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                            >
                                H3
                            </ToolbarButton>

                            <span className="w-px h-5 bg-primaryWhite/20 mx-0.5" />

                            <ToolbarButton
                                title="Bold"
                                active={editor.isActive("bold")}
                                onClick={() => editor.chain().focus().toggleBold().run()}
                            >
                                <TextB size={15} weight="bold" />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Italic"
                                active={editor.isActive("italic")}
                                onClick={() => editor.chain().focus().toggleItalic().run()}
                            >
                                <TextItalic size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Underline"
                                active={editor.isActive("underline")}
                                onClick={() => editor.chain().focus().toggleUnderline().run()}
                            >
                                <TextUnderline size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Strikethrough"
                                active={editor.isActive("strike")}
                                onClick={() => editor.chain().focus().toggleStrike().run()}
                            >
                                <TextStrikethrough size={15} />
                            </ToolbarButton>

                            <span className="w-px h-5 bg-primaryWhite/20 mx-0.5" />

                            <ToolbarButton
                                title="Bullet List"
                                active={editor.isActive("bulletList")}
                                onClick={() => editor.chain().focus().toggleBulletList().run()}
                            >
                                <ListBullets size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Numbered List"
                                active={editor.isActive("orderedList")}
                                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                            >
                                <ListNumbers size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Blockquote"
                                active={editor.isActive("blockquote")}
                                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                            >
                                <Quotes size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Inline Code"
                                active={editor.isActive("code")}
                                onClick={() => editor.chain().focus().toggleCode().run()}
                            >
                                <Code size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Code Block"
                                active={editor.isActive("codeBlock")}
                                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                            >
                                <CodeBlock size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Horizontal Rule"
                                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                            >
                                <Minus size={15} />
                            </ToolbarButton>

                            <span className="w-px h-5 bg-primaryWhite/20 mx-0.5" />

                            <ToolbarButton
                                title="Insert Link"
                                active={editor.isActive("link") || linkPromptOpen}
                                onClick={() => {
                                    setImgUrlPromptOpen(false);
                                    setLinkUrl(editor.getAttributes("link").href || "");
                                    setLinkPromptOpen((prev) => !prev);
                                }}
                            >
                                <LinkIcon size={15} />
                            </ToolbarButton>
                            <ToolbarButton
                                title="Upload Image"
                                disabled={uploading}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <UploadSimple size={15} />
                                <span className="hidden sm:inline">
                                    {uploading ? "Uploading..." : "Upload"}
                                </span>
                            </ToolbarButton>
                            <ToolbarButton
                                title="Insert Image from URL"
                                active={imgUrlPromptOpen}
                                onClick={() => {
                                    setLinkPromptOpen(false);
                                    setImgUrlPromptOpen((prev) => !prev);
                                }}
                            >
                                <ImageIcon size={15} />
                            </ToolbarButton>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Inline Popover: Insert Link */}
            {linkPromptOpen && mode === "visual" && (
                <form
                    onSubmit={applyLink}
                    className="bg-surfaceDark border-b border-primaryYellow/50 px-4 py-2.5 flex flex-wrap items-center gap-2"
                >
                    <input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        placeholder="https://example.com (leave empty to remove link)"
                        className="flex-1 min-w-[220px] bg-background text-primaryWhite text-xs px-3 py-1.5 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="px-3 py-1.5 bg-primaryYellow text-background text-xs font-bold"
                    >
                        Apply
                    </button>
                    <button
                        type="button"
                        onClick={() => setLinkPromptOpen(false)}
                        className="px-2.5 py-1.5 text-xs text-secondaryWhite hover:text-primaryWhite"
                    >
                        Cancel
                    </button>
                </form>
            )}

            {/* Inline Popover: Insert Image URL */}
            {imgUrlPromptOpen && mode === "visual" && (
                <form
                    onSubmit={insertImageFromUrl}
                    className="bg-surfaceDark border-b border-primaryYellow/50 px-4 py-2.5 flex flex-wrap items-center gap-2"
                >
                    <input
                        type="text"
                        value={imgUrl}
                        onChange={(e) => setImgUrl(e.target.value)}
                        placeholder="/assets/image.png or https://..."
                        className="flex-1 min-w-[220px] bg-background text-primaryWhite text-xs px-3 py-1.5 border border-primaryWhite/40 focus:border-primaryYellow focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="px-3 py-1.5 bg-primaryYellow text-background text-xs font-bold"
                    >
                        Insert Image
                    </button>
                    <button
                        type="button"
                        onClick={() => setImgUrlPromptOpen(false)}
                        className="px-2.5 py-1.5 text-xs text-secondaryWhite hover:text-primaryWhite"
                    >
                        Cancel
                    </button>
                </form>
            )}

            {uploadError && (
                <div className="bg-red-950/50 border-b border-red-400/50 px-4 py-2 text-xs text-red-300">
                    {uploadError}
                </div>
            )}

            {/* Editor Canvas */}
            {mode === "visual" ? (
                <div className="bg-background flex-1">
                    <EditorContent editor={editor} />
                </div>
            ) : (
                <textarea
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    spellCheck={false}
                    className="w-full min-h-[460px] bg-surfaceDark text-primaryWhite font-mono text-xs sm:text-sm p-5 focus:outline-none leading-relaxed resize-y"
                    placeholder="<h2>Section Title</h2><p>Write article HTML here...</p>"
                />
            )}
        </div>
    );
};

export default TiptapEditor;
