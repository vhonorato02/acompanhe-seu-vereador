import { Icon } from "@/components/Icon";

export function DerivedLabel({ children, className }: { children: string; className?: string }) {
  return (
    <span className={className ? `derived-label ${className}` : "derived-label"}>
      <Icon name="info" size={14} /> {children}
    </span>
  );
}
