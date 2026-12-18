"use client";

import { useState } from "react";
import { UI } from "@/lib/content/ui";

export function ShareRecord({ title, text, url }: { title: string; text: string; url: string }) {
  const [status, setStatus] = useState<string | null>(null);

  async function share() {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text, url });
        setStatus(UI.share.shared);
        return;
      }
      await navigator.clipboard.writeText(`${title}\n${text}\n${url}`);
      setStatus(UI.share.copied);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setStatus(UI.share.manual);
    }
  }

  return (
    <>
      <button type="button" className="link-button" onClick={() => void share()} aria-label={`${UI.share.action} ${title}`}>
        {UI.share.action}
      </button>
      <span className="small soft" role="status">
        {status}
      </span>
    </>
  );
}
