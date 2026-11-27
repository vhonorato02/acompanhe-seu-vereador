import Link from "next/link";
import { formatCollectionDate } from "@/lib/format";
import type { Dataset } from "@/lib/data/types";

export const SOURCE_LABEL = "Fonte dos dados";

export function Source({ d }: { d: Dataset }) {
  return (
    <aside className="source" aria-label={SOURCE_LABEL}>
      <p>
        Dados públicos obtidos da <a href={d.source.url}>{d.source.name}</a>, coletados em {formatCollectionDate(d.run.collectedAt)} ({d.scope.description}).
      </p>
      <p>
        <Link href="/como-funciona">Glossário e tipos de documento</Link>, <Link href="/metodologia">metodologia</Link>,{" "}
        <Link href="/dados">dados abertos</Link> ou <Link href="/correcoes">comunicar erro</Link>.
      </p>
      {d.run.mode === "sample" && (
        <p className="note notice space-top-sm">
          Versão de desenvolvimento com amostra dos dados, não a coleta completa.
        </p>
      )}
    </aside>
  );
}
