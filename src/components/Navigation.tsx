"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, type IconName } from "./Icon";
import { MenuButton } from "./AppMenu";
import { SITE } from "@/lib/site";

const TABS: ReadonlyArray<{ href: string; label: string; icon: IconName; active: (p: string) => boolean }> = [
  { href: "/", label: "Início", icon: "start", active: (p: string) => p === "/" },
  { href: "/vereadores", label: "Vereadores", icon: "people", active: (p: string) => p.startsWith("/vereadores") || p.startsWith("/comparar") },
  { href: "/bairros", label: "Bairros", icon: "map", active: (p: string) => p.startsWith("/bairros") },
  { href: "/buscar", label: "Buscar", icon: "search", active: (p: string) => p.startsWith("/buscar") || p.startsWith("/proposicoes") || p.startsWith("/normas") },
];

function routeContext(pathname: string): { title: string; fallback: string } {
  if (pathname.startsWith("/vereadores/")) return { title: "Perfil parlamentar", fallback: "/vereadores" };
  if (pathname.startsWith("/vereadores")) return { title: "Vereadores", fallback: "/" };
  if (pathname.startsWith("/comparar")) return { title: "Comparar", fallback: "/vereadores" };
  if (pathname.startsWith("/bairros/")) return { title: "Bairro", fallback: "/bairros" };
  if (pathname.startsWith("/bairros")) return { title: "Bairros", fallback: "/" };
  if (pathname.startsWith("/proposicoes")) return { title: "Proposições", fallback: "/" };
  if (pathname.startsWith("/normas")) return { title: "Leis e normas", fallback: "/" };
  if (pathname.startsWith("/como-funciona")) return { title: "Como funciona", fallback: "/" };
  if (pathname.startsWith("/metodologia")) return { title: "Metodologia", fallback: "/" };
  if (pathname.startsWith("/dados")) return { title: "Dados abertos", fallback: "/" };
  if (pathname.startsWith("/correcoes")) return { title: "Correções", fallback: "/" };
  if (pathname.startsWith("/sobre")) return { title: "Sobre", fallback: "/" };
  if (pathname.startsWith("/privacidade")) return { title: "Privacidade", fallback: "/" };
  if (pathname.startsWith("/termos")) return { title: "Termos de uso", fallback: "/" };
  return { title: SITE.name, fallback: "/" };
}

export function TopBar() {
  const p = usePathname();
  const router = useRouter();
  const subpage = p !== "/";
  const ctx = routeContext(p);

  function back() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(ctx.fallback);
    }
  }

  return (
    <div className="page">
      <div className={`topbar-app${subpage ? " is-subpage" : ""}`}>
        {subpage && (
          <>
            <button type="button" className="topbar-voltar" onClick={back} aria-label="Voltar">
              <Icon name="back" size={20} />
            </button>
            <span className="topbar-titulo">{ctx.title}</span>
          </>
        )}
        <Link href="/" className="marca">
          <img src="/marca/emblema.png" alt="" width={33} height={32} />
          <span>
            {SITE.name}
            <small>{SITE.organizationShort}</small>
          </span>
        </Link>
      </div>
      <div className="topbar-dir">
        <TopNavigation />
        <MenuButton variant="topo" />
      </div>
    </div>
  );
}

export function TopNavigation() {
  const p = usePathname();
  return (
    <nav className="topnav" aria-label="Principal">
      {TABS.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          aria-current={
            a.active(p) && !(a.href === "/vereadores" && p.startsWith("/comparar")) && !(a.href === "/buscar" && p.startsWith("/normas"))
              ? "page"
              : undefined
          }
        >
          {a.label}
        </Link>
      ))}
      <Link href="/comparar" aria-current={p.startsWith("/comparar") ? "page" : undefined}>
        Comparar
      </Link>
      <Link href="/normas" aria-current={p.startsWith("/normas") ? "page" : undefined}>
        Leis
      </Link>
    </nav>
  );
}

export function TabBar() {
  const p = usePathname();
  return (
    <nav className="tabbar" aria-label="Atalhos">
      <ul>
        {TABS.map((a) => (
          <li key={a.href}>
            <Link href={a.href} aria-current={a.active(p) ? "page" : undefined}>
              <span className="tab-ico">
                <Icon name={a.icon} />
              </span>
              {a.label}
            </Link>
          </li>
        ))}
        <li>
          <MenuButton variant="aba" />
        </li>
      </ul>
    </nav>
  );
}
