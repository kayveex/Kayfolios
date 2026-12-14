"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Crop, MagnifyingGlassMinus, MagnifyingGlassPlus, X } from "@phosphor-icons/react";

const ASPECT_PRESETS = [
    { key: "16:9", label: "16:9 (Card)", ratio: 16 / 9 },
    { key: "4:3", label: "4:3", ratio: 4 / 3 },
    { key: "1:1", label: "1:1", ratio: 1 },
    { key: "original", label: "Original", ratio: null },
];

const MAX_OUTPUT_WIDTH = 1600;
const VIEWPORT_MAX_W = 520;
const VIEWPORT_MAX_H = 340;

const ImageCropModal = ({
    file,
    defaultAspect = "16:9",
    onConfirm,
    onCancel,
}) => {
    const [imageUrl, setImageUrl] = useState("");
    const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
    const [aspectKey, setAspectKey] = useState(defaultAspect);
    const [zoom, setZoom] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [processing, setProcessing] = useState(false);

    const dragStateRef = useRef({
        dragging: false,
        startX: 0,
        startY: 0,
        origX: 0,
        origY: 0,
    });

    useEffect(() => {
        if (!file) return;
        const url = URL.createObjectURL(file);
        setImageUrl(url);
        setNaturalSize({ w: 0, h: 0 });
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setAspectKey(defaultAspect);
        return () => URL.revokeObjectURL(url);
    }, [file, defaultAspect]);

    const activeRatio = useMemo(() => {
        const preset = ASPECT_PRESETS.find((p) => p.key === aspectKey);
        if (preset?.ratio) return preset.ratio;
        if (naturalSize.w > 0 && naturalSize.h > 0) {
            return naturalSize.w / naturalSize.h;
        }
        return 16 / 9;
    }, [aspectKey, naturalSize]);

    const viewportSize = useMemo(() => {
        let w = VIEWPORT_MAX_W;
        let h = w / activeRatio;
        if (h > VIEWPORT_MAX_H) {
            h = VIEWPORT_MAX_H;
            w = h * activeRatio;
        }
        return { w: Math.round(w), h: Math.round(h) };
    }, [activeRatio]);

    const baseScale = useMemo(() => {
        if (!naturalSize.w || !naturalSize.h) return 1;
        return Math.max(
            viewportSize.w / naturalSize.w,
            viewportSize.h / naturalSize.h
        );
    }, [naturalSize, viewportSize]);

    const clampOffset = useCallback(
        (nextX, nextY, currentZoom) => {
            if (!naturalSize.w || !naturalSize.h) return { x: 0, y: 0 };
            const scale = baseScale * currentZoom;
            const scaledW = naturalSize.w * scale;
            const scaledH = naturalSize.h * scale;
            const maxX = Math.max(0, (scaledW - viewportSize.w) / 2);
            const maxY = Math.max(0, (scaledH - viewportSize.h) / 2);
            return {
                x: Math.min(maxX, Math.max(-maxX, nextX)),
                y: Math.min(maxY, Math.max(-maxY, nextY)),
            };
        },
        [baseScale, naturalSize, viewportSize]
    );

    useEffect(() => {
        setOffset((prev) => clampOffset(prev.x, prev.y, zoom));
    }, [zoom, aspectKey, clampOffset]);

    useEffect(() => {
        if (!file) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !processing) onCancel();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [file, processing, onCancel]);

    if (!file) return null;

    const handlePointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragStateRef.current = {
            dragging: true,
            startX: e.clientX,
            startY: e.clientY,
            origX: offset.x,
            origY: offset.y,
        };
    };

    const handlePointerMove = (e) => {
        if (!dragStateRef.current.dragging) return;
        const dx = e.clientX - dragStateRef.current.startX;
        const dy = e.clientY - dragStateRef.current.startY;
        setOffset(
            clampOffset(
                dragStateRef.current.origX + dx,
                dragStateRef.current.origY + dy,
                zoom
            )
        );
    };

    const handlePointerUp = (e) => {
        if (dragStateRef.current.dragging) {
            dragStateRef.current.dragging = false;
            try {
                e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
                // ignore
            }
        }
    };

    const handleCropAndUpload = async () => {
        if (!naturalSize.w || !naturalSize.h) return;
        setProcessing(true);

        try {
            const img = new window.Image();
            img.src = imageUrl;
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
            });

            const scale = baseScale * zoom;
            const scaledW = naturalSize.w * scale;
            const scaledH = naturalSize.h * scale;

            const imgLeftInViewport = (viewportSize.w - scaledW) / 2 + offset.x;
            const imgTopInViewport = (viewportSize.h - scaledH) / 2 + offset.y;

            const srcX = Math.max(0, -imgLeftInViewport / scale);
            const srcY = Math.max(0, -imgTopInViewport / scale);
            const srcW = Math.min(naturalSize.w - srcX, viewportSize.w / scale);
            const srcH = Math.min(naturalSize.h - srcY, viewportSize.h / scale);

            const outW = Math.min(MAX_OUTPUT_WIDTH, Math.max(1, Math.round(srcW)));
            const outH = Math.max(1, Math.round(outW / activeRatio));

            const canvas = document.createElement("canvas");
            canvas.width = outW;
            canvas.height = outH;

            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

            const isPng = file.type === "image/png";
            const targetMime = isPng ? "image/png" : "image/webp";
            const blob = await new Promise((resolve) =>
                canvas.toBlob(resolve, targetMime, 0.9)
            );

            if (!blob) {
                onConfirm(file);
                return;
            }

            const baseName = file.name.replace(/\.[^.]+$/, "");
            const ext = isPng ? "png" : "webp";
            const croppedFile = new File([blob], `${baseName}-cropped.${ext}`, {
                type: targetMime,
            });
            onConfirm(croppedFile);
        } catch {
            onConfirm(file);
        } finally {
            setProcessing(false);
        }
    };

    const currentScale = baseScale * zoom;
    const estWidth = naturalSize.w
        ? Math.min(
              MAX_OUTPUT_WIDTH,
              Math.round(viewportSize.w / Math.max(0.0001, currentScale))
          )
        : 0;
    const estHeight = estWidth ? Math.round(estWidth / activeRatio) : 0;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Crop Image"
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
            <div className="w-full max-w-2xl bg-surface border-2 border-primaryYellow shadow-brutal-yellow flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-surfaceDark border-b-2 border-primaryWhite/20">
                    <div className="flex items-center gap-2 text-primaryWhite text-sm font-bold">
                        <Crop size={18} className="text-primaryYellow" />
                        <span>Crop &amp; Frame Image</span>
                    </div>
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onCancel}
                        aria-label="Cancel crop"
                        className="p-1 text-secondaryWhite hover:text-primaryWhite"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Aspect Ratio Presets */}
                <div className="px-4 py-2.5 bg-surfaceDark/60 border-b border-primaryWhite/15 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-secondaryWhite mr-1">
                            Ratio:
                        </span>
                        {ASPECT_PRESETS.map((preset) => (
                            <button
                                key={preset.key}
                                type="button"
                                onClick={() => setAspectKey(preset.key)}
                                className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                                    aspectKey === preset.key
                                        ? "bg-primaryYellow text-background border-primaryYellow"
                                        : "bg-surfaceDark text-secondaryWhite border-primaryWhite/25 hover:border-primaryYellow hover:text-primaryWhite"
                                }`}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>

                    {estWidth > 0 && (
                        <span className="text-[11px] text-secondaryWhite">
                            Output: ~{estWidth} × {estHeight} px
                        </span>
                    )}
                </div>

                {/* Interactive Crop Viewport */}
                <div className="p-5 flex flex-col items-center justify-center bg-[#15181C] gap-4">
                    <div
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        style={{
                            width: `${viewportSize.w}px`,
                            height: `${viewportSize.h}px`,
                            maxWidth: "100%",
                        }}
                        className="relative overflow-hidden border-2 border-primaryYellow bg-black cursor-grab active:cursor-grabbing select-none touch-none"
                    >
                        {imageUrl && (
                            <img
                                src={imageUrl}
                                alt="Crop preview"
                                draggable={false}
                                onLoad={(e) => {
                                    setNaturalSize({
                                        w: e.currentTarget.naturalWidth,
                                        h: e.currentTarget.naturalHeight,
                                    });
                                }}
                                style={{
                                    width: naturalSize.w
                                        ? `${naturalSize.w * currentScale}px`
                                        : "auto",
                                    height: naturalSize.h
                                        ? `${naturalSize.h * currentScale}px`
                                        : "auto",
                                    maxWidth: "none",
                                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                                }}
                                className="absolute left-1/2 top-1/2 pointer-events-none"
                            />
                        )}

                        {/* Rule-of-thirds grid overlay */}
                        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
                            <div className="border-r border-b border-white/60" />
                            <div className="border-r border-b border-white/60" />
                            <div className="border-b border-white/60" />
                            <div className="border-r border-b border-white/60" />
                            <div className="border-r border-b border-white/60" />
                            <div className="border-b border-white/60" />
                            <div className="border-r border-white/60" />
                            <div className="border-r border-white/60" />
                            <div />
                        </div>
                    </div>

                    {/* Zoom Controls */}
                    <div className="w-full max-w-md flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() =>
                                setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))
                            }
                            aria-label="Zoom out"
                            className="p-1 text-secondaryWhite hover:text-primaryYellow"
                        >
                            <MagnifyingGlassMinus size={16} />
                        </button>
                        <input
                            type="range"
                            min="1"
                            max="3"
                            step="0.02"
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            aria-label="Zoom"
                            className="flex-1 accent-[#FFA841]"
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))
                            }
                            aria-label="Zoom in"
                            className="p-1 text-secondaryWhite hover:text-primaryYellow"
                        >
                            <MagnifyingGlassPlus size={16} />
                        </button>
                        <span className="text-[11px] text-secondaryWhite w-10 text-right">
                            {zoom.toFixed(1)}x
                        </span>
                    </div>

                    <p className="text-[11px] text-secondaryWhite text-center">
                        Drag image to reposition, use slider to zoom.
                    </p>
                </div>

                {/* Footer Actions */}
                <div className="px-4 py-3 bg-surfaceDark border-t-2 border-primaryWhite/20 flex flex-wrap items-center justify-between gap-2">
                    <button
                        type="button"
                        disabled={processing}
                        onClick={() => onConfirm(file)}
                        className="px-3 py-1.5 text-xs font-semibold text-secondaryWhite hover:text-primaryWhite border border-primaryWhite/30"
                    >
                        Upload Original (No Crop)
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={processing}
                            onClick={onCancel}
                            className="px-3.5 py-1.5 text-xs font-semibold text-secondaryWhite hover:text-primaryWhite border border-primaryWhite/30"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={processing || !naturalSize.w}
                            onClick={handleCropAndUpload}
                            className="px-4 py-1.5 text-xs font-bold bg-primaryYellow text-background border-2 border-primaryYellow inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                            <Check size={14} weight="bold" />
                            {processing ? "Processing..." : "Crop & Upload"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageCropModal;
