"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { MenuButton } from "./AppMenu";
import { NAVIGATION, NAV_TABS, ROUTE_TITLES } from "@/lib/content/menu";
import { SITE } from "@/lib/site";

const isActive = (tab: (typeof NAV_TABS)[number], p: string) =>
  tab.prefixes.length === 0 ? p === tab.href : tab.prefixes.some((prefix) => p.startsWith(prefix));

function routeContext(pathname: string): { title: string; fallback: string } {
  return ROUTE_TITLES.find((r) => pathname.startsWith(r.prefix)) ?? { title: SITE.name, fallback: "/" };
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
            <button type="button" className="topbar-back" onClick={back} aria-label={NAVIGATION.back}>
              <Icon name="back" size={20} />
            </button>
            <span className="topbar-title">{ctx.title}</span>
          </>
        )}
        <Link href="/" className="brand">
          <img src="/marca/emblema.png" alt="" width={33} height={32} />
          <span>
            {SITE.name}
            <small>{SITE.organizationShort}</small>
          </span>
        </Link>
      </div>
      <div className="topbar-end">
        <TopNavigation />
        <MenuButton variant="header" />
      </div>
    </div>
  );
}

export function TopNavigation() {
  const p = usePathname();
  return (
    <nav className="topnav" aria-label={NAVIGATION.main}>
      {NAV_TABS.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          aria-current={
            isActive(a, p) && !(a.href === "/vereadores" && p.startsWith("/comparar")) && !(a.href === "/buscar" && p.startsWith("/normas"))
              ? "page"
              : undefined
          }
        >
          {a.label}
        </Link>
      ))}
      <Link href="/comparar" aria-current={p.startsWith("/comparar") ? "page" : undefined}>
        {NAVIGATION.compare}
      </Link>
      <Link href="/normas" aria-current={p.startsWith("/normas") ? "page" : undefined}>
        {NAVIGATION.laws}
      </Link>
    </nav>
  );
}

export function TabBar() {
  const p = usePathname();
  return (
    <nav className="tabbar" aria-label={NAVIGATION.shortcuts}>
      <ul>
        {NAV_TABS.map((a) => (
          <li key={a.href}>
            <Link href={a.href} aria-current={isActive(a, p) ? "page" : undefined}>
              <span className="tab-ico">
                <Icon name={a.icon} />
              </span>
              {a.label}
            </Link>
          </li>
        ))}
        <li>
          <MenuButton variant="tab" />
        </li>
      </ul>
    </nav>
  );
}
