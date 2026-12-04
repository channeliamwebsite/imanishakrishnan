"use client";

import { useId, useRef, useState } from "react";
import { Film, Images, Trash2, Upload } from "lucide-react";
import type { MediaAsset } from "@/types/content";
import { playableVideoUrl } from "@/lib/cloudinary/url";
import { uploadVideo, VIDEO_ACCEPT_ATTRIBUTE } from "@/lib/cms/media";
import { useAdminAuth } from "../AdminAuth";
import { AdminButton, Notice } from "../ui";
import { MediaPicker } from "./ImageField";

/**
 * A video file in the media library: upload (signed direct upload to Cloudinary), replace,
 * choose an earlier upload, or remove. Stores a MediaAsset with resourceType "video".
 */
export function VideoField({
  label,
  help,
  folder,
  value,
  onChange,
  error,
}: {
  label: string;
  help?: string;
  folder: string;
  value: MediaAsset | undefined;
  onChange: (value: MediaAsset | undefined) => void;
  error?: string;
}) {
  const { getIdToken, identity } = useAdminAuth();
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const hasVideo = !!value?.url;

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      onChange(await uploadVideo(file, { folder, idToken: await getIdToken(), by: identity }));
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="font-sans text-sm font-semibold text-foreground">{label}</legend>
      <div className="flex flex-col gap-4 rounded-md border border-dashed border-border p-3 sm:flex-row">
        <div className="flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded bg-background sm:w-56">
          {hasVideo ? (
            <video key={value!.url} src={playableVideoUrl(value!.url)} controls preload="metadata" playsInline className="size-full bg-black object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-1 font-sans text-xs text-muted">
              <Film className="size-6" aria-hidden />
              No video
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInput}
              id={inputId}
              type="file"
              accept={VIDEO_ACCEPT_ATTRIBUTE}
              className="sr-only"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <AdminButton size="sm" loading={uploading} onClick={() => fileInput.current?.click()}>
              <Upload className="size-3.5" aria-hidden /> {hasVideo ? "Replace" : "Upload"}
            </AdminButton>
            <AdminButton size="sm" onClick={() => setPicking(true)}>
              <Images className="size-3.5" aria-hidden /> Choose from library
            </AdminButton>
            {hasVideo && (
              <AdminButton size="sm" variant="danger" onClick={() => onChange(undefined)}>
                <Trash2 className="size-3.5" aria-hidden /> Remove
              </AdminButton>
            )}
          </div>
          {hasVideo && (
            <p className="truncate font-sans text-xs text-muted" title={value!.publicId}>
              {value!.publicId.split("/").pop()}
            </p>
          )}
          {uploading && <p className="font-sans text-xs text-muted">Uploading… large videos can take a minute. Keep this page open.</p>}
          {help && <p className="font-sans text-xs text-muted">{help}</p>}
          {uploadError && <Notice tone="error">{uploadError}</Notice>}
          {error && <p className="font-sans text-xs font-semibold text-red-700">{error}</p>}
        </div>
      </div>
      {picking && (
        <MediaPicker
          kind="video"
          onClose={() => setPicking(false)}
          onPick={(asset) => {
            onChange(asset);
            setPicking(false);
          }}
        />
      )}
    </fieldset>
  );
}
