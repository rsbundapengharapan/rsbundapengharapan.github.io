"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HiOutlineArrowRight } from "react-icons/hi2";
import { supabase, supabaseReady, Berita, formatTanggal } from "../../lib/supabase";

export default function BeritaTerbaru() {
  const [list, setList] = useState<Berita[] | null>(null);

  useEffect(() => {
    if (!supabaseReady) {
      setList([]);
      return;
    }
    let cancelled = false;
    supabase
      .from("berita")
      .select("id, slug, judul, isi, gambar_url, published_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (!cancelled) setList((data as Berita[]) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (list && list.length === 0) return null;

  return (
    <section className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-gray-900 sm:text-xl">Berita Terbaru</h2>
        <Link
          href="/berita"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-cusblue transition-colors hover:bg-cusblue/5"
        >
          Lihat semua <HiOutlineArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {list === null
          ? [0, 1, 2].map((i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
                <div className="h-36 animate-pulse bg-gray-100" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-20 animate-pulse rounded-full bg-gray-100" />
                  <div className="h-4 w-full animate-pulse rounded-full bg-gray-100" />
                </div>
              </div>
            ))
          : list.map((berita) => (
              <Link
                key={berita.id}
                href={`/berita?slug=${berita.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/5"
              >
                <div className="relative h-36 overflow-hidden bg-cusblue/10">
                  {berita.gambar_url ? (
                    <img
                      src={berita.gambar_url}
                      alt={berita.judul}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-bold text-cusblue">
                      RS Bunda Pengharapan
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-gray-500">{formatTanggal(berita.published_at)}</p>
                  <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-gray-900 transition-colors group-hover:text-cusblue">
                    {berita.judul}
                  </h3>
                </div>
              </Link>
            ))}
      </div>
    </section>
  );
}
