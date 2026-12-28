"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, supabaseReady, Berita, formatTanggal } from "../../lib/supabase";

export default function BeritaTerbaru() {
  const router = useRouter();
  const [list, setList] = useState<Berita[]>([]);

  useEffect(() => {
    if (!supabaseReady) return;
    supabase
      .from("berita")
      .select("id, slug, judul, isi, gambar_url, published_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setList((data as Berita[]) ?? []));
  }, []);

  if (list.length === 0) return null;

  return (
    <div className="p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-gray-900 text-xl font-bold">Berita Terbaru</h2>
            <p className="text-gray-500 text-sm mt-1">Info dan kabar terbaru dari RS Bunda Pengharapan</p>
          </div>
          <button
            onClick={() => router.push("/berita")}
            className="text-sm font-semibold text-cusblue hover:underline shrink-0"
          >
            Lihat semua &rarr;
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {list.map((berita) => (
            <button
              key={berita.id}
              onClick={() => router.push(`/berita?slug=${berita.slug}`)}
              className="text-left rounded-3xl overflow-hidden bg-cuswhite hover:shadow-lg transition-shadow"
            >
              {berita.gambar_url ? (
                <img src={berita.gambar_url} alt={berita.judul} className="w-full h-40 object-cover" />
              ) : (
                <div className="w-full h-40 bg-cusblue/10 flex items-center justify-center text-cusblue font-bold text-sm">
                  RS Bunda Pengharapan
                </div>
              )}
              <div className="p-4">
                <p className="text-gray-500 text-xs">{formatTanggal(berita.published_at)}</p>
                <h3 className="text-gray-900 font-bold mt-1 line-clamp-2">{berita.judul}</h3>
                <p className="text-gray-600 text-sm mt-2 line-clamp-2">{berita.isi}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
