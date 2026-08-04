"use client";

import { useState, useRef } from "react";
import { Upload, X, RefreshCw, Image as ImageIcon, Loader2, Link as LinkIcon, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type ImageUploadBucket = "news" | "guild" | "team" | "site-assets";

interface ImageUploadProps {
  bucket: ImageUploadBucket;
  value: string | null | undefined;
  onChange: (url: string) => void;
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  className?: string;
  aspectRatio?: "video" | "square" | "banner";
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function ImageUpload({
  bucket,
  value,
  onChange,
  label,
  error: customError,
  helperText = "Max size: 5MB. Formats: JPG, PNG, WEBP",
  disabled = false,
  className,
  aspectRatio = "video",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [directUrl, setDirectUrl] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const currentUrl = value || "";

  const handleFile = async (file: File) => {
    setUploadError(null);

    // Client-side validation
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setUploadError("Invalid file type. Only JPG, PNG, and WEBP are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setUploadError("File size exceeds 5MB limit.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image.");
      }

      onChange(data.url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "An unexpected error occurred during upload."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled || isUploading) return;

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled || isUploading) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    onChange("");
    setUploadError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleApplyDirectUrl = () => {
    if (directUrl.trim()) {
      onChange(directUrl.trim());
      setShowUrlInput(false);
      setDirectUrl("");
    }
  };

  const aspectClasses = {
    video: "aspect-video max-h-48",
    square: "aspect-square max-h-36 max-w-36",
    banner: "aspect-[3/1] max-h-40",
  }[aspectRatio];

  return (
    <div className={cn("w-full space-y-2", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-dragon-text-secondary">
            {label}
          </label>
          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-xs text-dragon-text-muted hover:text-dragon-neon transition-colors flex items-center gap-1"
          >
            <LinkIcon className="w-3 h-3" />
            {showUrlInput ? "File Upload Mode" : "Paste Direct URL"}
          </button>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        onChange={handleInputChange}
        disabled={disabled || isUploading}
        className="hidden"
      />

      {/* Direct URL Input Mode */}
      {showUrlInput ? (
        <div className="flex gap-2">
          <input
            type="url"
            placeholder="https://..."
            value={directUrl}
            onChange={(e) => setDirectUrl(e.target.value)}
            disabled={disabled}
            className="flex-1 px-4 py-2.5 bg-dragon-bg-700 border border-dragon-neon/20 rounded-lg text-sm text-dragon-text placeholder:text-dragon-text-muted focus:outline-none focus:border-dragon-neon/60"
          />
          <button
            type="button"
            onClick={handleApplyDirectUrl}
            disabled={!directUrl.trim() || disabled}
            className="px-4 py-2.5 bg-dragon-neon/20 text-dragon-neon border border-dragon-neon/30 hover:bg-dragon-neon/30 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            Apply
          </button>
        </div>
      ) : currentUrl ? (
        /* Image Preview State */
        <div className="relative group border border-dragon-neon/20 rounded-xl overflow-hidden bg-dragon-bg-800/80 p-2 transition-all">
          <div className={cn("relative w-full rounded-lg overflow-hidden bg-dragon-bg-900 flex items-center justify-center", aspectClasses)}>
            {/* eslint-disable-next-html-element-suppression */}
            <img
              src={currentUrl}
              alt="Uploaded Preview"
              className="w-full h-full object-contain"
              onError={(e) => {
                // Fallback icon on image load error
                (e.target as HTMLElement).style.display = "none";
              }}
            />
            <div className="absolute inset-0 bg-dragon-bg-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-xs">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={disabled || isUploading}
                className="px-3 py-2 bg-dragon-bg-700/90 text-dragon-text border border-dragon-neon/30 hover:border-dragon-neon text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 shadow-lg"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || isUploading}
                className="px-3 py-2 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 shadow-lg"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between px-1">
            <span className="text-[11px] text-dragon-text-muted truncate max-w-[70%]">
              {currentUrl}
            </span>
            <span className="text-[10px] uppercase font-semibold text-dragon-neon bg-dragon-neon/10 px-2 py-0.5 rounded border border-dragon-neon/20">
              {bucket}
            </span>
          </div>
        </div>
      ) : (
        /* Uploading or Drop Zone State */
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !isUploading && !disabled && inputRef.current?.click()}
          className={cn(
            "relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-3 bg-dragon-bg-800/40 hover:bg-dragon-bg-800/70",
            dragActive
              ? "border-dragon-neon bg-dragon-neon/10 shadow-[0_0_20px_rgba(0,255,170,0.15)]"
              : "border-dragon-neon/20 hover:border-dragon-neon/40",
            disabled && "opacity-50 cursor-not-allowed",
            isUploading && "cursor-wait border-dragon-neon/50 bg-dragon-neon/5"
          )}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 py-3">
              <Loader2 className="w-8 h-8 text-dragon-neon animate-spin" />
              <p className="text-sm font-medium text-dragon-text">
                Uploading image to Supabase...
              </p>
              <p className="text-xs text-dragon-text-muted">
                Target bucket: <span className="text-dragon-neon font-mono">{bucket}</span>
              </p>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-dragon-neon/10 border border-dragon-neon/20 flex items-center justify-center text-dragon-neon group-hover:scale-110 transition-transform">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-dragon-text">
                  <span className="text-dragon-neon font-semibold">Click to upload</span> or drag & drop image
                </p>
                <p className="text-xs text-dragon-text-muted">
                  Supports JPG, PNG, WEBP up to 5MB
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Upload Error Display */}
      {(uploadError || customError) && (
        <div className="flex items-center gap-1.5 text-xs text-red-400 mt-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadError || customError}</span>
        </div>
      )}

      {/* Helper Text */}
      {!uploadError && !customError && helperText && !currentUrl && (
        <p className="text-xs text-dragon-text-muted">{helperText}</p>
      )}
    </div>
  );
}
