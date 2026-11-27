import Link from "next/link";

export const NOT_FOUND = { title: "Página não encontrada" } as const;

export const OFFLINE = { title: "Sem conexão" } as const;

const SECTIONS = [
  { href: "/vereadores", label: "Vereadores em exercício", hint: "um perfil para cada vereador, em ordem alfabética" },
  { href: "/proposicoes", label: "Buscar proposições", hint: "requerimentos, indicações, moções e projetos" },
  { href: "/bairros", label: "Pedidos por bairro", hint: "o que foi pedido para cada localidade citada" },
  { href: "/como-funciona", label: "Como funciona", hint: "o que a Câmara faz e o que significa cada termo" },
] as const;

export function NotFoundContent() {
  return (
    <div className="prose">
      <h1>{NOT_FOUND.title}</h1>
      <p className="lede">
        Este endereço não existe ou mudou. <Link href="/">Voltar ao início</Link>.
      </p>
      <h2>Principais seções</h2>
      <ul>
        {SECTIONS.map((s) => (
          <li key={s.href}>
            <Link href={s.href}>{s.label}</Link>: {s.hint}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OfflineContent() {
  return (
    <div className="prose">
      <h1>{OFFLINE.title}</h1>
      <p className="lede">O aparelho está sem internet. Os documentos da Câmara voltam a abrir assim que a conexão retornar.</p>
      <p>
        Quando a conexão voltar, <a href="">recarregue a página</a>.
      </p>
    </div>
  );
}
