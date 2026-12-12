"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Tags, Package, Building2, Users, LayoutDashboard, LogOut, Bell, Logs, Headset, Menu, X, type LucideIcon, } from "lucide-react";
import styles from "./PanelSideMenu.module.css";

type SystemRole = "USER" | "ADMIN";
type CompanyRole = "OWNER" | "MANAGER" | "MEMBER";

interface MenuItem {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: SystemRole[];
  companyRoles?: CompanyRole[];
}
const BASE = "/painel" 

const MENU_GROUPS: MenuItem[][] = [
  [
    { key: "overview", label: "Visão geral da empresa", href: `${BASE}/visao-geral`, icon: Home },
    {
      key: "company", label: "Empresas", href: `${BASE}/empresas`, icon: Building2,
      roles: ["ADMIN"], companyRoles: ["OWNER"],
    },
    {
      key: "brand", label: "Marcas", href: `${BASE}/marcas`, icon: Tags,
      roles: ["ADMIN"], companyRoles: ["OWNER", "MANAGER"],
    },
    { key: "product",  label: "Produtos",   href: `${BASE}/produtos`,    icon: Package },
  ],
  [
    { key: "notifications", label: "Notificações",   href: `${BASE}/notificacoes`,   icon: Bell },
    { key: "support", label: "Suporte",   href: `${BASE}/suporte`,   icon: Headset },
    { key: "manage",        label: "Gerenciar plataforma", href: `${BASE}/gerenciar-plataforma`, icon: Users, roles: ["ADMIN"] },
    { key: "dashboard",     label: "Indicadores",  href: `${BASE}/indicadores`,       icon: LayoutDashboard },
    { key: "logs",          label: "Registros",            href: `${BASE}/registros`,            icon: Logs, roles: ["ADMIN"] },
  ],
];
export function PanelSideMenu({
  role,
  companyRoles = [],
}: {
  role: SystemRole;
  companyRoles?: CompanyRole[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const canSee = (item: MenuItem) => {
    if (!item.roles && !item.companyRoles) return true;
    const bySystem = item.roles?.includes(role) ?? false;
    const byCompany = item.companyRoles?.some((r) => companyRoles.includes(r)) ?? false;
    return bySystem || byCompany;
  };

  const groups = MENU_GROUPS
    .map((group) => group.filter(canSee))
    .filter((group) => group.length > 0);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const current = groups.flat().find((item) => isActive(item.href));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/entrar");
  }

  return (
    <nav className={styles.nav} aria-label="Menu do painel">
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        <span className={styles.toggleText}>
          <span className={styles.toggleLabel}>{open ? "Fechar menu" : "Menu"}</span>
          {current && <span className={styles.toggleCurrent}>{current.label}</span>}
        </span>
      </button>

      <div id={listId} className={`${styles.panel} ${open ? styles.panelOpen : ""}`}>
      <div className={styles.groups}>
        {groups.map((group, i) => (
          <div key={i} className={styles.group}>
            {group.map(({ key, label, href, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={key}
                  href={href}
                  className={`${styles.item} ${active ? styles.active : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={18} className={styles.icon} aria-hidden />
                  <span className={styles.label}>{label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <button type="button" onClick={handleLogout} className={styles.item}>
          <LogOut size={18} className={styles.icon} aria-hidden />
          <span className={styles.label}>Sair</span>
        </button>
      </div>
      </div>
    </nav>
  );
}