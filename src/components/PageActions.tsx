"use client";

import { useState } from "react";
import { UI } from "@/lib/content/ui";
import { Icon } from "./Icon";

export function PageActions({ title, text }: { title: string; text?: string }) {
  const [status, setStatus] = useState<string | null>(null);

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        setStatus(UI.share.shared);
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setStatus(UI.share.copied);
        return;
      } catch {
        setStatus(UI.share.manual);
        return;
      }
    }
    setStatus(UI.share.manual);
  }

  return (
    <div className="page-actions">
      <button type="button" className="button-pill" onClick={() => void share()}>
        <Icon name="share" size={16} />
        {UI.share.action}
      </button>
      {status && (
        <span className="small soft" role="status" aria-live="polite">
          {status}
        </span>
      )}
    </div>
  );
}
