import { UI } from "@/lib/content/ui";

export interface TocItem {
  id: string;
  label: string;
}

export function Toc({ items }: { items: readonly TocItem[] }) {
  return (
    <nav className="toc" aria-label={UI.toc.title}>
      <p className="toc-title">{UI.toc.title}</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`}>{item.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
