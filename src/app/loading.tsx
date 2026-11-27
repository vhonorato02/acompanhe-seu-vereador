import { UI } from "@/lib/content/ui";

export default function Loading() {
  return (
    <div className="skeleton-grid" role="status" aria-busy="true" aria-label={UI.loading}>
      <div className="skeleton-block tall" />
      <div className="skeleton-block" />
      <div className="skeleton-block" />
    </div>
  );
}
