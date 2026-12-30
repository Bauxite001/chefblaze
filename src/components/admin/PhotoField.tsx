"use client";

import { useId, useState } from "react";
import { MEDIA_BUCKET, mediaUrl } from "@/lib/media";
import { preparePhoto } from "@/lib/prepare-photo";
import { browserClient } from "@/lib/supabase/browser";
import { useFieldError } from "./Form";

type Props = { name: string; label: string; hint: string; folder: "dishes" | "services" | "profile"; defaultPath?: string | null; optional?: boolean };

/**
 * Uploads straight from the browser to Supabase Storage as the signed-in admin.
 * The storage rules in the database decide whether that is allowed.
 */
export function PhotoField({ name, label, hint, folder, defaultPath, optional }: Props) {
  const id = useId();
  const [path, setPath] = useState(defaultPath ?? "");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const invalid = useFieldError(name);
  const error = problem ?? invalid;

  async function choose(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setProblem(undefined);
    try {
      const { blob, extension, cutout } = await preparePhoto(file);
      const next = `${folder}/${crypto.randomUUID()}${cutout ? "-cutout" : ""}.${extension}`;
      const { error: failed } = await browserClient().storage.from(MEDIA_BUCKET).upload(next, blob, { contentType: blob.type, cacheControl: "31536000" });
      if (failed) throw new Error("The photo didn't upload. Check your connection and try again.");
      setPath(next);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "The photo didn't upload. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      <p className="admin-hint" id={`${id}-hint`}>
        {hint}
      </p>
      {path && (
        // eslint-disable-next-line @next/next/no-img-element -- a small preview; no need to optimise it
        <img className="admin-preview" src={mediaUrl(path)} alt="The photo as it is now" />
      )}
      <input type="hidden" name={name} value={path} />
      <input id={id} type="file" accept="image/*" disabled={busy} aria-invalid={error ? true : undefined} aria-describedby={`${id}-hint ${id}-status`} onChange={(e) => choose(e.target.files?.[0])} />
      <p id={`${id}-status`} role="status" className={error ? "admin-error" : "admin-hint"}>
        {busy ? "Preparing and uploading…" : (error ?? "")}
      </p>
      {optional && path && !busy && (
        <button type="button" className="admin-link" onClick={() => setPath("")}>
          Remove photo
        </button>
      )}
    </div>
  );
}
