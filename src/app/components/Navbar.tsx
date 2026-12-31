"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  HiOutlineHome,
  HiOutlineCalendarDays,
  HiOutlineNewspaper,
  HiOutlineBriefcase,
  HiOutlinePhone,
  HiOutlineBuildingOffice2,
  HiOutlineBars3,
  HiOutlineXMark,
} from "react-icons/hi2";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: HiOutlineHome },
  { href: "/schedule", label: "Jadwal", icon: HiOutlineCalendarDays },
  { href: "/berita", label: "Berita", icon: HiOutlineNewspaper },
  { href: "/lowongan", label: "Lowongan", icon: HiOutlineBriefcase },
  { href: "/#call-section", label: "Kontak", icon: HiOutlinePhone },
  { href: "/about", label: "Tentang", icon: HiOutlineBuildingOffice2 },
];

export default function Navbar() {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && !activeHash;
    if (href.startsWith("/#")) return pathname === "/" && activeHash === href.slice(1);
    return pathname === href;
  };

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false);
    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (pathname === "/" || document.getElementById(id)) {
        e.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        window.history.replaceState(null, "", `#${id}`);
        setActiveHash(`#${id}`);
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 rounded-t-3xl border-b border-gray-200/70 bg-cuswhite">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-xl py-1" aria-label="RS Bunda Pengharapan — Beranda">
          <Image
            src="/logo.png"
            alt=""
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 object-contain"
            priority
          />
          <span className="leading-tight">
            <span className="block text-xs font-normal text-gray-900">Rumah Sakit</span>
            <span className="block text-[15px] font-bold text-gray-900 sm:text-base">Bunda Pengharapan</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={(e) => handleNav(e, href)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-cusblue text-white shadow-sm"
                    : "text-gray-600 hover:bg-white hover:text-cusblue"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition-all duration-200 hover:bg-gray-50 active:scale-95 md:hidden"
        >
          {menuOpen ? <HiOutlineXMark className="h-6 w-6" /> : <HiOutlineBars3 className="h-6 w-6" />}
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-gray-100 bg-white px-4 py-3 md:hidden">
          <div className="grid gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={(e) => handleNav(e, href)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${
                    active ? "bg-cusblue text-white" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
