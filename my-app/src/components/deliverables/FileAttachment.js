"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";
import {
  formatFileSize,
  getDeliverableFile,
} from "../../lib/deliverableFiles";

export default function FileAttachment({ attachment, file, onRemove }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function loadPreview() {
      try {
        const blob = file || (await getDeliverableFile(attachment.id));
        if (!blob) {
          if (active) setLoadError("File data is unavailable in this browser.");
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        if (active) {
          setPreviewUrl(objectUrl);
          setLoadError("");
        }
      } catch {
        if (active) {
          setLoadError("File preview could not be loaded.");
        }
      }
    }

    loadPreview();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attachment.id, file]);

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-[#eeedf4] bg-white p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
        <FileText size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-semibold text-[#55556a]">
          {attachment.name}
        </p>
        <p className="mt-1 text-[9px] text-[#9999a9]">
          {(attachment.type || "File").split("/").pop()?.toUpperCase()} ·{" "}
          {formatFileSize(attachment.size || 0)}
        </p>
        {previewUrl ? (
          <div className="mt-1.5 flex flex-wrap gap-3">
            <a
              className="inline-flex items-center gap-1 text-[9px] font-semibold text-violet-700 hover:text-violet-900"
              href={previewUrl}
              rel="noreferrer"
              target="_blank"
            >
              <ExternalLink size={11} /> Preview
            </a>
            <a
              className="inline-flex items-center gap-1 text-[9px] font-semibold text-[#77788b] hover:text-violet-700"
              download={attachment.name}
              href={previewUrl}
            >
              <Download size={11} /> Download
            </a>
          </div>
        ) : (
          <p className={`mt-1.5 text-[9px] ${loadError ? "text-rose-600" : "text-[#9999a9]"}`}>
            {loadError || "Loading file…"}
          </p>
        )}
      </div>
      {onRemove && (
        <button
          aria-label={`Remove ${attachment.name}`}
          className="shrink-0 rounded-md px-2 py-1 text-[9px] font-semibold text-rose-600 hover:bg-rose-50"
          onClick={onRemove}
          type="button"
        >
          Remove
        </button>
      )}
    </div>
  );
}
