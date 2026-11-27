"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "./Icon";
import { InstallHelp, MENU, MENU_EXPLORE, MENU_INSTITUTIONAL, THEME_OPTIONS } from "@/lib/content/menu";
import { SITE } from "@/lib/site";
import { THEME_KEY, setTheme, readTheme, syncThemeMetadata, systemDarkMode, type ThemeMode } from "@/lib/theme";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let menuOpen = false;
let openMenuHandler: (() => void) | null = null;
const openListeners = new Set<() => void>();

function setMenuOpen(value: boolean) {
  if (menuOpen === value) return;
  menuOpen = value;
  for (const cb of openListeners) cb();
}

function subscribeOpen(cb: () => void) {
  openListeners.add(cb);
  return () => {
    openListeners.delete(cb);
  };
}

const getMenuOpen = () => menuOpen;
const getServerMenuOpen = () => false;

export function MenuButton({ variant }: { variant: "header" | "tab" }) {
  const isOpen = useSyncExternalStore(subscribeOpen, getMenuOpen, getServerMenuOpen);

  if (variant === "tab") {
    return (
      <button type="button" className="tabbar-btn" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => openMenuHandler?.()}>
        <span className="tab-ico">
          <Icon name="menu" />
        </span>
        {MENU.more}
      </button>
    );
  }

  return (
    <button type="button" className="topbar-menu" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => openMenuHandler?.()}>
      <Icon name="menu" size={18} />
      <span>{MENU.open}</span>
    </button>
  );
}

export function AppMenuDialog() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const titleId = useId();

  const [theme, setThemeState] = useState<ThemeMode>("system");
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [installHelp, setInstallHelp] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const closeMenu = useCallback(() => {
    const dlg = dialogRef.current;
    if (dlg?.open) dlg.close();
  }, []);

  const openMenu = useCallback(() => {
    const dlg = dialogRef.current;
    if (!dlg || dlg.open) return;
    setNotice(null);
    dlg.showModal();
    setMenuOpen(true);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    openMenuHandler = openMenu;
    const dlg = dialogRef.current;
    if (!dlg) return;

    dlg.setAttribute("closedby", "any");

    const initialTheme = readTheme();
    syncThemeMetadata(initialTheme);
    setThemeState(initialTheme);
    setSystemPrefersDark(systemDarkMode());

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };
    mq.addEventListener("change", onSystemChange);

    const onStorageChange = (e: StorageEvent) => {
      if (e.key !== null && e.key !== THEME_KEY) return;
      const nextTheme = readTheme();
      syncThemeMetadata(nextTheme);
      setThemeState(nextTheme);
    };
    window.addEventListener("storage", onStorageChange);

    const onClose = () => {
      dlg.returnValue = "";
      setMenuOpen(false);
      setInstallHelp(false);
    };
    dlg.addEventListener("close", onClose);

    let removeLightDismiss: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPress = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onRelease = (e: PointerEvent) => {
        if (pressedOutside && outside(e) && dlg.open) dlg.close();
      };
      dlg.addEventListener("pointerdown", onPress);
      dlg.addEventListener("pointerup", onRelease);
      removeLightDismiss = () => {
        dlg.removeEventListener("pointerdown", onPress);
        dlg.removeEventListener("pointerup", onRelease);
      };
    }

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }

    const onInstallAvailable = (e: Event) => {
      e.preventDefault();
      promptRef.current = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    };
    const onInstall = () => {
      promptRef.current = null;
      setCanInstall(false);
      setInstalled(true);
      setNotice(MENU.installed);
    };

    window.addEventListener("beforeinstallprompt", onInstallAvailable);
    window.addEventListener("appinstalled", onInstall);

    return () => {
      if (openMenuHandler === openMenu) openMenuHandler = null;
      mq.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorageChange);
      dlg.removeEventListener("close", onClose);
      removeLightDismiss?.();
      window.removeEventListener("beforeinstallprompt", onInstallAvailable);
      window.removeEventListener("appinstalled", onInstall);
    };
  }, [openMenu]);

  function chooseTheme(mode: ThemeMode) {
    setTheme(mode);
    setThemeState(mode);
  }

  async function install() {
    const event = promptRef.current;
    if (event) {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") {
        promptRef.current = null;
        setCanInstall(false);
        setNotice(MENU.installStarted);
      }
      return;
    }
    setInstallHelp((v) => !v);
  }

  async function share() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: document.title || SITE.name, text: SITE.motto, url });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setNotice(MENU.copied);
        return;
      } catch (err) {
        void err;
        setNotice(MENU.copyManually);
        return;
      }
    }
    setNotice(MENU.copyManually);
  }

  const themeDescription =
    theme === "system"
      ? MENU.themeSystem(systemPrefersDark)
      : theme === "light"
        ? MENU.themeLight
        : MENU.themeDark;

  return (
    <dialog ref={dialogRef} className="sheet" aria-labelledby={titleId}>
      <div className="sheet-handle" aria-hidden="true" />
      <div className="sheet-header">
        <div className="sheet-brand">
          <img src="/marca/emblema.png" alt="" width={28} height={27} />
          <div>
            <h2 id={titleId}>{SITE.name}</h2>
            <p className="sheet-subtitle">{`${SITE.city} · ${SITE.organizationShort}`}</p>
          </div>
        </div>
        <button type="button" className="sheet-close" onClick={closeMenu} aria-label={MENU.close} autoFocus>
          <Icon name="close" size={20} />
        </button>
      </div>

      <section className="sheet-group" aria-label={MENU.appearance}>
        <h3>{MENU.appearance}</h3>
        <div className="theme-grid" role="group" aria-label={MENU.themeGroup}>
          {THEME_OPTIONS.map((op) => (
            <button
              key={op.value}
              type="button"
              className="theme-option"
              aria-pressed={theme === op.value}
              onClick={() => chooseTheme(op.value)}
            >
              <Icon name={op.icon} size={19} />
              <span>{op.label}</span>
            </button>
          ))}
        </div>
        <p className="theme-caption">{themeDescription}</p>
      </section>

      <section className="sheet-group" aria-label={MENU.explore}>
        <h3>{MENU.explore}</h3>
        <ul className="sheet-list">
          {MENU_EXPLORE.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={closeMenu}>
                <span className="sheet-item-start">
                  <Icon name={item.icon} size={19} />
                  <span>{item.label}</span>
                </span>
                <Icon name="arrow" size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sheet-group" aria-label={MENU.transparency}>
        <h3>{MENU.transparency}</h3>
        <ul className="sheet-list">
          {MENU_INSTITUTIONAL.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={closeMenu}>
                <span className="sheet-item-start">
                  <Icon name={item.icon} size={19} />
                  <span>{item.label}</span>
                </span>
                <Icon name="arrow" size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sheet-group" aria-label={MENU.appActions}>
        <h3>{MENU.app}</h3>
        <ul className="sheet-list">
          {!installed && (
            <li>
              <button type="button" className="sheet-action" onClick={() => void install()}>
                <span className="sheet-item-start">
                  <Icon name="install" size={19} />
                  <span>{canInstall ? MENU.installNow : MENU.addToHome}</span>
                </span>
                <Icon name="arrow" size={16} />
              </button>
            </li>
          )}
          <li>
            <button type="button" className="sheet-action" onClick={() => void share()}>
              <span className="sheet-item-start">
                <Icon name="share" size={19} />
                <span>{MENU.share}</span>
              </span>
              <Icon name="arrow" size={16} />
            </button>
          </li>
        </ul>
        {installHelp && <InstallHelp />}
        {notice && (
          <p className="sheet-note" role="status" aria-live="polite">
            {notice}
          </p>
        )}
      </section>
    </dialog>
  );
}
