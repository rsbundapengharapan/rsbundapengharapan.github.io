"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HiOutlineMagnifyingGlass, HiArrowLeft, HiOutlineCalendarDays } from "react-icons/hi2";
import Navbar from "../components/Navbar";
import Call from "../components/Call";
import Footer from "../components/Footer";
import { supabase, supabaseReady, Berita, formatTanggal, igEmbedUrl } from "../../lib/supabase";

const shellClass =
  "mx-auto my-2 min-h-screen w-[calc(100%-1rem)] max-w-7xl rounded-3xl bg-cuswhite font-avenir sm:my-4 sm:w-[calc(100%-2rem)]";

function BeritaContent() {
  const params = useSearchParams();
  const slug = params.get("slug");
  const [list, setList] = useState<Berita[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!supabaseReady) {
      setError("Layanan berita belum dikonfigurasi.");
      return;
    }
    supabase
      .from("berita")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError("Gagal memuat berita.");
        else setList(data ?? []);
      });
  }, []);

  useEffect(() => {
    if (slug) window.scrollTo({ top: 0 });
  }, [slug]);

  const selected = list?.find((b) => b.slug === slug);
  const filtered = (list ?? []).filter((b) =>
    `${b.judul} ${b.isi}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className={shellClass}>
      <Navbar />
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        {slug ? (
          <div className="mx-auto max-w-4xl">
            <Link
              href="/berita"
              className="mb-4 inline-flex items-center gap-2 rounded-lg px-1 py-1 text-sm font-semibold text-cusblue transition-colors hover:bg-cusblue/5"
            >
              <HiArrowLeft className="h-4 w-4" /> Semua Berita
            </Link>
            {list === null && !error ? (
              <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white">
                <div className="h-72 animate-pulse bg-gray-100" />
                <div className="space-y-3 p-6 sm:p-10">
                  <div className="h-4 w-32 animate-pulse rounded-full bg-gray-100" />
                  <div className="h-8 w-3/4 animate-pulse rounded-full bg-gray-100" />
                  <div className="h-4 w-full animate-pulse rounded-full bg-gray-100" />
                  <div className="h-4 w-5/6 animate-pulse rounded-full bg-gray-100" />
                </div>
              </div>
            ) : selected ? (
              <article className="overflow-hidden rounded-3xl border border-gray-100 bg-white">
                {selected.instagram_url && igEmbedUrl(selected.instagram_url) ? (
                  <div className="flex w-full justify-center bg-cuswhite py-4">
                    <iframe
                      src={igEmbedUrl(selected.instagram_url)}
                      title={selected.judul}
                      className="h-[620px] w-full max-w-[540px] border-0"
                      loading="lazy"
                      allow="encrypted-media"
                    />
                  </div>
                ) : (
                  selected.gambar_url && (
                    <img
                      src={selected.gambar_url}
                      alt={selected.judul}
                      className="max-h-[480px] w-full object-cover"
                    />
                  )
                )}
                <div className="mx-auto max-w-3xl p-6 sm:p-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cusblue/10 px-3 py-1 text-xs font-semibold text-cusblue">
                    <HiOutlineCalendarDays className="h-3.5 w-3.5" />
                    {formatTanggal(selected.published_at)}
                  </span>
                  <h1 className="mt-3 text-balance text-2xl font-bold leading-snug tracking-tight text-gray-900 sm:text-4xl">
                    {selected.judul}
                  </h1>
                  <div className="my-6 h-px bg-gray-100" />
                  <div className="whitespace-pre-wrap text-pretty text-base leading-relaxed text-gray-700 sm:text-lg">
                    {selected.isi}
                  </div>
                </div>
              </article>
            ) : (
              <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center text-gray-500">
                {error || "Berita tidak ditemukan."}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-5 flex flex-col gap-4 rounded-3xl border border-gray-100 bg-white p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Berita</h1>
                <p className="mt-1 text-sm text-gray-500 sm:text-base">
                  Informasi dan kabar terbaru RS Bunda Pengharapan
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari berita..."
                  aria-label="Cari berita"
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm transition-all duration-200 focus:border-cusblue/50 focus:outline-none focus:ring-2 focus:ring-cusblue/25"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center text-gray-500">
                {error}
              </div>
            )}
            {!list && !error && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="overflow-hidden rounded-3xl border border-gray-100 bg-white">
                    <div className="h-48 animate-pulse bg-gray-100" />
                    <div className="space-y-3 p-5">
                      <div className="h-3 w-24 animate-pulse rounded-full bg-gray-100" />
                      <div className="h-4 w-full animate-pulse rounded-full bg-gray-100" />
                      <div className="h-4 w-2/3 animate-pulse rounded-full bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {list && list.length === 0 && (
              <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center text-gray-500">
                Belum ada berita.
              </div>
            )}
            {list && list.length > 0 && filtered.length === 0 && (
              <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center text-gray-500">
                Tidak ada berita yang cocok dengan &ldquo;{query}&rdquo;.
              </div>
            )}
            {filtered.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((berita) => (
                  <Link
                    key={berita.id}
                    href={`/berita?slug=${berita.slug}`}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5"
                  >
                    <div className="relative h-48 overflow-hidden bg-cusblue/10">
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
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-medium text-gray-500">{formatTanggal(berita.published_at)}</p>
                      <h2 className="mt-1.5 line-clamp-2 font-bold leading-snug text-gray-900 transition-colors group-hover:text-cusblue">
                        {berita.judul}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600">{berita.isi}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cusblue">
                        Baca selengkapnya <span aria-hidden="true">&rarr;</span>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <Call />
      <Footer />
    </main>
  );
}

export default function BeritaPage() {
  return (
    <Suspense
      fallback={
        <main className={shellClass}>
          <Navbar />
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <div className="h-64 animate-pulse rounded-3xl bg-white" />
          </div>
          <Call />
          <Footer />
        </main>
      }
    >
      <BeritaContent />
    </Suspense>
  );
}
