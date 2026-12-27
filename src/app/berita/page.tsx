"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { supabase, supabaseReady, Berita, formatTanggal } from "../../lib/supabase";

function BeritaContent() {
  const router = useRouter();
  const params = useSearchParams();
  const slug = params.get("slug");
  const [list, setList] = useState<Berita[] | null>(null);
  const [error, setError] = useState("");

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

  return (
    <main className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
      <Navbar />
      <div className="p-4">
        <div className="container mx-auto p-4 sm:p-8">
          {slug ? (
            <div>
              <button
                onClick={() => router.push("/berita")}
                className="mb-4 text-sm font-semibold text-cusblue hover:underline"
              >
                &larr; Semua Berita
              </button>
              {list === null && !error ? (
                <div className="h-64 bg-gray-200 animate-pulse rounded-3xl" />
              ) : selected ? (
                <article className="bg-white rounded-3xl p-6 sm:p-10">
                  <p className="text-gray-500 text-sm">{formatTanggal(selected.published_at)}</p>
                  <h1 className="text-gray-900 text-2xl sm:text-3xl font-bold mt-1">{selected.judul}</h1>
                  {selected.gambar_url && (
                    <img
                      src={selected.gambar_url}
                      alt={selected.judul}
                      className="w-full max-h-[420px] object-cover rounded-3xl my-6"
                    />
                  )}
                  <div className="text-gray-700 text-lg whitespace-pre-wrap">{selected.isi}</div>
                </article>
              ) : (
                <p className="text-gray-500">{error || "Berita tidak ditemukan."}</p>
              )}
            </div>
          ) : (
            <div>
              <h1 className="text-gray-900 text-xl font-bold mb-4">Berita</h1>
              {error && <p className="text-gray-500">{error}</p>}
              {!list && !error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-3xl" />
                  ))}
                </div>
              )}
              {list && list.length === 0 && <p className="text-gray-500">Belum ada berita.</p>}
              {list && list.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {list.map((berita) => (
                    <button
                      key={berita.id}
                      onClick={() => router.push(`/berita?slug=${berita.slug}`)}
                      className="text-left bg-white rounded-3xl overflow-hidden hover:shadow-lg transition-shadow"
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
                      <div className="p-4">
                        <p className="text-gray-500 text-xs">{formatTanggal(berita.published_at)}</p>
                        <h2 className="text-gray-900 font-bold mt-1">{berita.judul}</h2>
                        <p className="text-gray-600 text-sm mt-2 line-clamp-3">{berita.isi}</p>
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
