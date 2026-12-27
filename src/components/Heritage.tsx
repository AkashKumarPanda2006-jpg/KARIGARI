"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Store,
  Users,
  ShoppingBag,
  ShieldCheck,
  LogIn,
  ArrowRight,
  Menu,
  X,
  Package,
  MapPin,
  HandCoins,
  Layers,
} from "lucide-react";
import { LanguageSwitcher } from "./ui/LanguageSwitcher";
import { KarigariLogo } from "./ui/KarigariLogo";
import { useLanguage } from "@/lib/translations";
import { useHeritageMotion } from "./useHeritageMotion";

function Brand() {
  return (
    <Link href="/" className="kg-brand kg-display">
      <KarigariLogo size={32} />
      Karigari
    </Link>
  );
}
export function PublicNav() {
  useHeritageMotion();
  const { t } = useLanguage();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const links = [
    ["/marketplace", t("nav_marketplace"), Store],
    ["/creators", t("nav_creator_affiliation"), Users],
    ["/buyer", t("nav_buyer"), ShoppingBag],
    ["/login?role=admin", t("nav_for_admins"), ShieldCheck],
    ["/login", t("login"), LogIn],
    ["/register", "Get Started", ArrowRight],
  ] as const;
  return (
    <nav
      className="kg-xnav"
      aria-label="Main"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Brand />
      <button
        ref={trigger}
        aria-expanded={open}
        aria-controls="public-links"
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <div className="kg-mobile-drawer" data-open={open} id="public-links">
        {links.map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            onClick={() => setOpen(false)}
            className={href.startsWith("/login") || href === "/register" ? "kg-press-cta" : ""}
          >
            {href !== "/register" && <Icon size={16} />} {label}{" "}
            {href === "/register" && <ArrowRight size={16} />}
          </Link>
        ))}
        <LanguageSwitcher className="kg-languages" />
      </div>
    </nav>
  );
}

export function PublicFooter() {
  return (
    <footer className="kg-footer">
      <Brand />
      <p>
        Explore the workshops behind Indian craft. A patch links each verified piece to its maker. The
        settlement ledger records the maker’s share. The demo simulates bank transfers.
      </p>
      <div>
        <Link href="/marketplace">Marketplace</Link>
        <Link href="/creators">Creator programme</Link>
        <Link href="/buyer">Buyer board</Link>
        <Link href="/login">Artisan sign in</Link>
      </div>
    </footer>
  );
}

export function AuthVisual({ register = false }) {
  useHeritageMotion();
  return (
    <div className="kg-auth-visual">
      <Image
        src="/login-hero.jpg"
        alt="Hand-painted Pattachitra scroll"
        fill
        loading="eager"
        sizes="(min-width:1024px) 50vw, 100vw"
        className="object-cover object-center"
      />
      <Brand />
      <div>
        <p className="kg-label mb-3">The Artisan Network</p>
        <p className="kg-display">
          {register
            ? "Give your workshop a storefront. Show buyers where each piece began."
            : "“Every thread spun, every shape moulded, is a testament to human ingenuity and the enduring dignity of craft.”"}
        </p>
      </div>
    </div>
  );
}

export function Words({ children }: { children: string }) {
  return (
    <>
      {children
        .trim()
        .split(/\s+/)
        .map((word, i) => (
          <span key={i} className="kg-word-rise">
            <span style={{ animationDelay: i * 50 + "ms" }}>{word}</span>{" "}
          </span>
        ))}
    </>
  );
}
const metrics = {
  pieces: [Package, "#2563EB"],
  artisans: [ShieldCheck, "#15803D"],
  clusters: [MapPin, "#7C3AED"],
  share: [HandCoins, "#991B1B"],
  board: [Layers, "#1D4ED8"],
  orders: [ShoppingBag, "#15803D"],
} as const;
export function Metric({
  kind,
  value,
  label,
}: {
  kind: keyof typeof metrics;
  value: number | string;
  label: string;
}) {
  const [Icon, tint] = metrics[kind];
  const figure = useRef<HTMLSpanElement>(null);
  const target = String(value || "—");
  useEffect(() => {
    const node = figure.current!;
    node.textContent = target;
    if (
      target === "—" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.IntersectionObserver
    )
      return;
    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      function tick(time: number) {
        const locked = Math.floor(((time - start) / 480) * target.length);
        node.textContent = target.replace(/\d/g, (digit, index) =>
          index < locked ? digit : String(Math.floor(Math.random() * 10)),
        );
        if (locked < target.length) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);
  return (
    <span className="kg-stat kg-reveal" style={{ "--stat-tint": tint } as CSSProperties}>
      <span className="kg-stat-figure">
        <span className="sr-only">{target}</span>
        <span aria-hidden ref={figure}>
          {target}
        </span>
      </span>
      <span>
        <Icon size={14} />
        {label}
      </span>
    </span>
  );
}
export function EditorialState({ children }: { children: ReactNode }) {
  return (
    <div className="kg-editorial-state" role="status">
      <span className="kg-icon-badge">
        <Package size={22} />
      </span>
      {children}
    </div>
  );
}
