"use client";

import { useState } from "react";
import { Icon } from "./Icon";

export function PageActions({ title, text }: { title: string; text?: string }) {
  const [status, setStatus] = useState<string | null>(null);

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: title, text: text, url });
        setStatus("Compartilhado");
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setStatus("Link copiado");
        return;
      } catch {
        setStatus("Use a barra do navegador para copiar");
        return;
      }
    }
    setStatus("Use a barra do navegador para copiar");
  }

  return (
    <div className="page-actions">
      <button type="button" className="button-pill" onClick={() => void share()}>
        <Icon name="share" size={16} />
        Compartilhar
      </button>
      {status && (
        <span className="small soft" role="status" aria-live="polite">
          {status}
        </span>
      )}
    </div>
  );
}
