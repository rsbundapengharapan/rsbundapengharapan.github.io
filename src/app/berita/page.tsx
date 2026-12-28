"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HiOutlineMagnifyingGlass, HiArrowLeft } from "react-icons/hi2";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { supabase, supabaseReady, Berita, formatTanggal, igEmbedUrl } from "../../lib/supabase";

function BeritaContent() {
  const router = useRouter();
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

  const selected = list?.find((b) => b.slug === slug);
  const filtered = (list ?? []).filter((b) =>
    `${b.judul} ${b.isi}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
      <Navbar />
      <div className="p-4">
        <div className="container mx-auto p-4 sm:p-8">
          {slug ? (
            <div>
              <button
                onClick={() => router.push("/berita")}
                className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-cusblue hover:underline"
              >
                <HiArrowLeft className="h-4 w-4" /> Semua Berita
              </button>
              {list === null && !error ? (
                <div className="h-64 bg-gray-200 animate-pulse rounded-3xl" />
              ) : selected ? (
                <article className="bg-white rounded-3xl overflow-hidden">
                  {selected.gambar_url ? (
                    <img
                      src={selected.gambar_url}
                      alt={selected.judul}
                      className="w-full max-h-[460px] object-cover"
                    />
                  ) : (
                    selected.instagram_url &&
                    igEmbedUrl(selected.instagram_url) && (
                      <div className="w-full flex justify-center bg-cuswhite py-4">
                        <iframe
                          src={igEmbedUrl(selected.instagram_url)}
                          title={selected.judul}
                          className="w-full max-w-[540px] h-[620px] border-0"
                          loading="lazy"
                          allow="encrypted-media"
                        />
                      </div>
                    )
                  )}
                  <div className="p-6 sm:p-10 max-w-3xl mx-auto">
                    <span className="inline-block bg-cusblue/10 text-cusblue text-xs font-semibold px-3 py-1 rounded-full">
                      {formatTanggal(selected.published_at)}
                    </span>
                    <h1 className="text-gray-900 text-2xl sm:text-4xl font-bold mt-3 leading-snug">
                      {selected.judul}
                    </h1>
                    <div className="h-px bg-gray-100 my-6" />
                    <div className="text-gray-700 text-base sm:text-lg leading-relaxed whitespace-pre-wrap">
                      {selected.isi}
                    </div>
                  </div>
                </article>
              ) : (
                <p className="text-gray-500">{error || "Berita tidak ditemukan."}</p>
              )}
            </div>
          ) : (
            <div>
              <div className="bg-white rounded-3xl p-6 sm:p-8 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h1 className="text-gray-900 text-2xl font-bold">Berita</h1>
                    <p className="text-gray-500 mt-1">Informasi dan kabar terbaru RS Bunda Pengharapan</p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Cari berita..."
                      className="w-full border rounded-xl pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cusblue/30"
                    />
                  </div>
                </div>
              </div>

              {error && <p className="text-gray-500">{error}</p>}
              {!list && !error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-72 bg-gray-200 animate-pulse rounded-3xl" />
                  ))}
                </div>
              )}
              {list && list.length === 0 && (
                <div className="bg-white rounded-3xl p-10 text-center text-gray-500">Belum ada berita.</div>
              )}
              {list && list.length > 0 && filtered.length === 0 && (
                <div className="bg-white rounded-3xl p-10 text-center text-gray-500">
                  Tidak ada berita yang cocok dengan &ldquo;{query}&rdquo;.
                </div>
              )}
              {filtered.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filtered.map((berita) => (
                    <button
                      key={berita.id}
                      onClick={() => router.push(`/berita?slug=${berita.slug}`)}
                      className="text-left bg-white rounded-3xl overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
                    >
                      {berita.gambar_url ? (
                        <img
                          src={berita.gambar_url}
                          alt={berita.judul}
                          className="w-full h-44 object-cover"
                        />
                      ) : (
                        <div className="w-full h-44 bg-cusblue/10 flex items-center justify-center text-cusblue font-bold">
                          RS Bunda Pengharapan
                        </div>
                      )}
                      <div className="p-4 flex-1 flex flex-col">
                        <p className="text-gray-500 text-xs">{formatTanggal(berita.published_at)}</p>
                        <h2 className="text-gray-900 font-bold mt-1 line-clamp-2">{berita.judul}</h2>
                        <p className="text-gray-600 text-sm mt-2 line-clamp-3">{berita.isi}</p>
                        <span className="text-cusblue text-sm font-semibold mt-3">Baca selengkapnya &rarr;</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default function BeritaPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
          <Navbar />
          <div className="p-8">
            <div className="h-64 bg-gray-200 animate-pulse rounded-3xl" />
          </div>
          <Footer />
        </main>
      }
    >
      <BeritaContent />
    </Suspense>
  );
}
