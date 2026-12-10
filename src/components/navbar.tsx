"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Moon, Sun, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { school } from "@/data/site";
import { cn } from "@/lib/utils";
import { LogoSmkIcon } from "@/components/logo-smk-icon";

interface SubItem {
  label: string;
  to: string;
}

interface NavItem {
  label: string;
  to: string;
  subItems?: SubItem[];
}

const mainNavItems: NavItem[] = [
  { label: "Beranda", to: "/" },
  {
    label: "Profil",
    to: "/profil",
    subItems: [
      { label: "Profil Sekolah", to: "/profil" },
      { label: "Presentasi Sosialisasi", to: "/presentasi" },
    ],
  },
  {
    label: "Program",
    to: "/program",
    subItems: [
      { label: "Teknik Komputer & Jaringan", to: "/program/tkj" },
      { label: "Teknik Kendaraan Ringan", to: "/program/tkr" },
      { label: "Teknik Audio Video", to: "/program/tav" },
      { label: "Kelas Bahasa Jepang", to: "/program/bahasa-jepang" },
      { label: "Kelas Digital Marketing", to: "/program/digital-marketing" },
    ],
  },
  {
    label: "Berita",
    to: "/berita",
    subItems: [
      { label: "Semua Berita", to: "/berita" },
      { label: "Berita Sekolah", to: "/berita/kategori/sekolah" },
      { label: "Prestasi", to: "/berita/kategori/prestasi" },
      { label: "Teknologi", to: "/berita/kategori/tekno" },
    ],
  },
  {
    label: "Galeri",
    to: "/galeri",
    subItems: [
      { label: "Galeri Foto", to: "/galeri" },
      { label: "Kontes Modifikasi", to: "/galeri/kontes-modifikasi" },
    ],
  },
  { label: "Alumni", to: "/alumni" },
  { label: "Pusat Karir", to: "/pusatkarir" },
  { label: "SPMB", to: "/ppdb" },
  {
    label: "Kontak",
    to: "/kontak",
    subItems: [
      { label: "Kontak Sekolah", to: "/kontak" },
      { label: "Kotak Saran & Aspirasi", to: "/kotak-saran" },
    ],
  },
];

function applyTheme(isDark: boolean) {
  const mode = isDark ? "dark" : "light";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = mode;

  let metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  if (!metaColorScheme) {
    metaColorScheme = document.createElement("meta");
    metaColorScheme.setAttribute("name", "color-scheme");
    document.head.appendChild(metaColorScheme);
  }
  metaColorScheme.setAttribute("content", mode);
}

function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const isDark = stored
      ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(isDark);
    applyTheme(isDark);
  }, []);

  const toggle = () => {
    setDark((d) => {
      const next = !d;
      applyTheme(next);
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  return { dark, toggle };
}

// Desktop Dropdown Item: Mendukung Hover Mouse + Tap Touchscreen / Smart TV
function DesktopDropdownItem({
  item,
  pathname,
  isOpen,
  onOpen,
  onClose,
  onToggle,
}: {
  item: NavItem;
  pathname: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}) {
  const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);

  return (
    <li
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") onOpen();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onClose();
      }}
    >
      <div className="flex items-center rounded-full">
        <Link
          href={item.to}
          onClick={onClose}
          className={cn(
            "rounded-l-full pl-4 pr-1.5 py-2 text-sm font-medium transition-colors hover:text-primary",
            active ? "text-primary font-semibold" : "text-foreground/80"
          )}
        >
          {item.label}
        </Link>

        {/* Tombol panah terpisah dengan area sentuh nyaman untuk Smart TV / Tablet */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-label={`Buka submenu ${item.label}`}
          className={cn(
            "flex items-center justify-center rounded-r-full pr-3 pl-1.5 py-2.5 text-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            active ? "text-primary" : "text-foreground/70"
          )}
        >
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>
      </div>

      {/* Panel Dropdown */}
      <div
        className={cn(
          "absolute left-0 top-full pt-2 w-60 z-50 transition-all duration-200",
          isOpen
            ? "opacity-100 visible translate-y-0 pointer-events-auto"
            : "opacity-0 invisible -translate-y-1 pointer-events-none"
        )}
      >
        <div
          role="menu"
          className="flex flex-col gap-1 rounded-2xl border bg-background/98 sm:bg-background/95 sm:backdrop-blur-xl p-2 shadow-xl"
        >
          {item.subItems?.map((sub) => {
            const subActive = pathname === sub.to;
            return (
              <Link
                key={sub.to}
                href={sub.to}
                role="menuitem"
                onClick={onClose}
                className={cn(
                  "block rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                  subActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "hover:bg-secondary hover:text-foreground text-foreground/80"
                )}
              >
                {sub.label}
              </Link>
            );
          })}
        </div>
      </div>
    </li>
  );
}

// Sub-Menu Mobile Ringan
function MobileNavItem({
  item,
  pathname,
  closeMenu,
}: {
  item: NavItem;
  pathname: string;
  closeMenu: () => void;
}) {
  const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
  const [isOpen, setIsOpen] = useState(active);

  if (item.subItems) {
    return (
      <li className="flex flex-col">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className={cn(
            "flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-secondary",
            active ? "text-primary font-semibold" : "text-foreground/80"
          )}
        >
          {item.label}
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>
        {/* CSS Transition murni menggantikan Framer Motion untuk performa mobile */}
        <div
          className={cn(
            "grid transition-all duration-200 ease-in-out pl-4 pr-2",
            isOpen ? "grid-rows-[1fr] opacity-100 mt-1" : "grid-rows-[0fr] opacity-0"
          )}
        >
          <div className="overflow-hidden border-l-2 border-primary/20 pl-2 flex flex-col gap-1">
            {item.subItems.map((sub) => {
              const subActive = pathname === sub.to;
              return (
                <Link
                  key={sub.to}
                  href={sub.to}
                  onClick={closeMenu}
                  className={cn(
                    "block rounded-lg px-4 py-2.5 text-sm transition-colors",
                    subActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "hover:bg-secondary text-foreground/70"
                  )}
                >
                  {sub.label}
                </Link>
              );
            })}
          </div>
        </div>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={item.to}
        onClick={closeMenu}
        className={cn(
          "block rounded-xl px-4 py-3 text-sm font-medium transition-colors",
          active
            ? "bg-primary/10 text-primary font-bold"
            : "hover:bg-secondary text-foreground/80"
        )}
      >
        {item.label}
      </Link>
    </li>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { dark, toggle } = useTheme();
  const pathname = usePathname();
  const ticking = useRef(false);
  const navRef = useRef<HTMLElement>(null);

  // Optimasi scroll dengan requestAnimationFrame + passive listener
  useEffect(() => {
    const onScroll = () => {
      if (!ticking.current) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 12);
          ticking.current = false;
        });
        ticking.current = true;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tutup mobile menu & desktop dropdown saat halaman berpindah
  useEffect(() => {
    setOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  // Tutup desktop dropdown saat tap di luar navbar atau tekan Escape
  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

  return (
    <div
      className={cn(
        "w-full transition-all duration-200 z-50 relative",
        scrolled ? "glass-card border-b py-2 shadow-sm" : "bg-transparent py-3"
      )}
    >
      <nav
        ref={navRef}
        className="container-page flex items-center justify-between mx-auto"
        aria-label="Navigasi utama"
      >
        <Link href="/" className="flex items-center gap-2.5 group z-50">
          <span className="grid h-9 w-9 place-items-center rounded-xl transition-transform group-hover:scale-105">
            <LogoSmkIcon className="h-full w-full object-contain" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-tight">{school.short}</span>
            <span className="text-[11px] text-muted-foreground">Kepanjen</span>
          </span>
        </Link>

        {/* Desktop Menu */}
        <ul className="hidden items-center gap-1 lg:flex z-50">
          {mainNavItems.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);

            if (item.subItems) {
              return (
                <DesktopDropdownItem
                  key={item.to}
                  item={item}
                  pathname={pathname}
                  isOpen={openDropdown === item.to}
                  onOpen={() => setOpenDropdown(item.to)}
                  onClose={() => setOpenDropdown(null)}
                  onToggle={() =>
                    setOpenDropdown((prev) => (prev === item.to ? null : item.to))
                  }
                />
              );
            }

            return (
              <li key={item.to}>
                <Link
                  href={item.to}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-primary",
                    active ? "text-primary font-semibold" : "text-foreground/80"
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-secondary"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right Actions */}
        <div className="flex items-center gap-2 z-50">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            aria-label="Ganti tema"
            className="rounded-full"
          >
            {dark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5" />}
          </Button>

          <Button
            asChild
            className="hidden sm:inline-flex bg-gradient-primary rounded-xl font-semibold shadow-sm"
          >
            <Link href="/ppdb">Daftar SPMB</Link>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden rounded-full"
            onClick={() => setOpen((o) => !o)}
            aria-label="Buka menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute top-full left-0 w-full lg:hidden bg-background/98 sm:bg-background/90 sm:backdrop-blur-xl border-b shadow-lg z-40"
          >
            <ul className="container-page flex flex-col gap-1 py-4 mx-auto max-h-[75vh] overflow-y-auto">
              {mainNavItems.map((item) => (
                <MobileNavItem
                  key={item.to}
                  item={item}
                  pathname={pathname}
                  closeMenu={() => setOpen(false)}
                />
              ))}
              <div className="pt-4 px-1 mt-2 border-t border-border/50">
                <Button
                  asChild
                  className="w-full bg-gradient-primary sm:hidden rounded-xl py-5 font-bold"
                >
                  <Link href="/ppdb" onClick={() => setOpen(false)}>
                    Daftar SPMB
                  </Link>
                </Button>
              </div>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}