"use client";

import { useCallback, useEffect, useState } from "react";
import {
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineMagnifyingGlass,
  HiOutlineBriefcase,
  HiOutlineCheckCircle,
  HiOutlinePauseCircle,
} from "react-icons/hi2";
import {
  supabase,
  Lowongan,
  slugify,
  formatTanggal,
  igShortcode,
  bersihkanCaption,
} from "../../lib/supabase";
import { compressToWebp } from "../../lib/image";

type FormState = {
  id?: string;
  judul: string;
  slug: string;
  isi: string;
  gambar_url: string;
  instagram_url: string;
  is_active: boolean;
};

const emptyForm: FormState = {
  judul: "",
  slug: "",
  isi: "",
  gambar_url: "",
  instagram_url: "",
  is_active: true,
};

const inputClass =
  "border border-gray-200 rounded-xl px-3 py-2.5 text-sm w-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cusblue/25 focus:border-cusblue/50";

const btnClass = "transition-all duration-200 active:scale-95 disabled:active:scale-100";

export default function LowonganPanel() {
  const [list, setList] = useState<Lowongan[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("lowongan")
      .select("*")
      .order("published_at", { ascending: false });
    setReady(true);
    if (error) setMessage(error.message);
    else setList((data as Lowongan[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setMessage("");

    let gambar_url = form.gambar_url.trim() || null;
    if (file) {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("lowongan").upload(path, file);
      if (uploadError) {
        setBusy(false);
        setMessage(`Upload gambar gagal: ${uploadError.message}`);
        return;
      }
      gambar_url = supabase.storage.from("lowongan").getPublicUrl(path).data.publicUrl;
    }

    const payload = {
      judul: form.judul.trim(),
      slug: slugify(form.slug) || slugify(form.judul),
      isi: form.isi,
      gambar_url,
      instagram_url: form.instagram_url.trim() || null,
      is_active: form.is_active,
    };

    const { error } = form.id
      ? await supabase.from("lowongan").update(payload).eq("id", form.id)
      : await supabase.from("lowongan").insert(payload);

    setBusy(false);
    if (error) {
      setMessage(error.message.includes("duplicate") ? "Slug sudah dipakai lowongan lain." : error.message);
      return;
    }
    setMessage(form.id ? "Lowongan diperbarui." : "Lowongan ditambahkan.");
    setForm(null);
    setFile(null);
    load();
  };

  const tarikIg = async () => {
    if (!form) return;
    const url = form.instagram_url.trim();
    if (!igShortcode(url)) {
      setMessage("Tempel URL postingan Instagram yang valid, contoh https://www.instagram.com/p/xxxx/");
      return;
    }
    if (form.isi.trim() && !window.confirm("Ganti isi lowongan dengan caption Instagram?")) return;
    setBusy(true);
    setMessage("");
    const { data, error } = await supabase.functions.invoke("instagram", { body: { url } });
    setBusy(false);
    if (error) {
      let detail = error.message;
      try {
        const body = await (error as { context?: Response }).context?.json();
        if (body?.error) detail = body.error;
      } catch {}
      setMessage(`Gagal menarik caption: ${detail}`);
      return;
    }
    if (!data?.caption) {
      setMessage("Caption tidak ditemukan.");
      return;
    }
    const caption = bersihkanCaption(data.caption);
    const isi = data.is_video ? `${caption}\n\nVideo : ${url}` : caption;

    let nextFile: File | null = null;
    if (data.thumbnail_base64) {
      try {
        const bytes = Uint8Array.from(atob(data.thumbnail_base64), (c) => c.charCodeAt(0));
        const raw = new Blob([bytes], { type: data.thumbnail_type || "image/jpeg" });
        nextFile = await compressToWebp(raw, `ig-${data.shortcode || "cover"}.webp`);
      } catch {
        // thumbnail gagal diproses -> tetap lanjut tanpa gambar
      }
    }

    setForm({ ...form, instagram_url: url, isi });
    if (nextFile) setFile(nextFile);
    setMessage(
      nextFile
        ? `Caption + gambar${data.is_video ? " (thumbnail video)" : ""} berhasil ditarik & dikompres ke webp. Gambar diupload saat Simpan.`
        : "Caption Instagram berhasil ditarik (hashtag & mention dibersihkan)."
    );
  };

  const hapus = async (row: Lowongan) => {
    if (!window.confirm(`Hapus lowongan "${row.judul}"?`)) return;
    const { error } = await supabase.from("lowongan").delete().eq("id", row.id);
    if (error) setMessage(error.message);
    else {
      setMessage("Lowongan dihapus.");
      load();
    }
  };

  const total = list.length;
  const aktif = list.filter((l) => l.is_active).length;
  const filled = total - aktif;
  const filtered = list.filter((l) =>
    `${l.judul} ${l.slug}`.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    {
      label: "Total Lowongan",
      value: total,
      icon: <HiOutlineBriefcase className="h-5 w-5" />,
      iconBg: "bg-cusblue/10 text-cusblue",
    },
    {
      label: "Aktif",
      value: aktif,
      icon: <HiOutlineCheckCircle className="h-5 w-5" />,
      iconBg: "bg-green-100 text-green-600",
    },
    {
      label: "Filled",
      value: filled,
      icon: <HiOutlinePauseCircle className="h-5 w-5" />,
      iconBg: "bg-gray-100 text-gray-500",
    },
  ];

  return (
    <div className="space-y-6">
      {message && (
        <div
          key={message}
          className="bg-white border-l-4 border-cusblue rounded-xl px-4 py-3 text-sm text-gray-700 shadow-sm animate-slide-down"
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            style={{ animationDelay: `${i * 60}ms` }}
            className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4 animate-slide-up transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${s.iconBg}`}>
              {s.icon}
            </div>
            <div>
              <p className="text-gray-500 text-xs">{s.label}</p>
              <p className="text-gray-900 text-2xl font-bold leading-tight">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <form onSubmit={save} className="bg-white rounded-2xl p-6 shadow-sm space-y-4 animate-slide-down">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-900 font-bold">{form.id ? "Edit Lowongan" : "Tulis Lowongan Baru"}</h2>
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setFile(null);
              }}
              className="text-sm text-gray-500 hover:text-gray-800 transition-colors duration-200"
            >
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Judul Lowongan</label>
              <input
                value={form.judul}
                onChange={(e) => setForm({ ...form, judul: e.target.value })}
                placeholder="Contoh: Perawat Pelaksana"
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Slug URL</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder={slugify(form.judul) || "otomatis-dari-judul"}
                className={inputClass}
              />
              <p className="text-xs text-gray-400">Kosongkan untuk dibuat otomatis dari judul.</p>
            </div>
          </div>

          <div className="space-y-1.5 bg-cuswhite rounded-2xl p-4">
            <label className="text-xs font-semibold text-gray-600">Tarik dari post IG (opsional)</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                placeholder="https://www.instagram.com/p/..."
                className={inputClass}
              />
              <button
                type="button"
                onClick={tarikIg}
                disabled={busy}
                className={`shrink-0 border border-cusblue text-cusblue rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cusblue/5 disabled:opacity-50 ${btnClass}`}
              >
                {busy ? "Menarik..." : "Tarik Caption"}
              </button>
            </div>
            <p className="text-xs text-gray-400">
              Caption otomatis masuk ke Isi Lowongan tanpa hashtag &amp; mention, thumbnail diambil &amp; dikompres ke webp. Untuk video/reels ditambahkan baris &ldquo;Video : URL&rdquo; dan videonya tampil via embed Instagram.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-600">Isi Lowongan</label>
            <textarea
              value={form.isi}
              onChange={(e) => setForm({ ...form, isi: e.target.value })}
              placeholder="Tulis deskripsi, kualifikasi, dan cara melamar..."
              required
              rows={8}
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-600">Gambar (opsional)</label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="text-sm file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-cusblue/10 file:text-cusblue file:text-sm file:font-semibold"
              />
              {(file || form.gambar_url) && (
                <img
                  src={file ? URL.createObjectURL(file) : form.gambar_url}
                  alt="preview"
                  className="h-20 w-32 rounded-xl object-cover"
                />
              )}
            </div>
          </div>

          <div className="space-y-1.5 max-w-xs">
            <label className="text-xs font-semibold text-gray-600">Status Lowongan</label>
            <select
              value={form.is_active ? "aktif" : "filled"}
              onChange={(e) => setForm({ ...form, is_active: e.target.value === "aktif" })}
              className={inputClass}
            >
              <option value="aktif">Aktif</option>
              <option value="filled">Filled</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              disabled={busy}
              className={`bg-cusblue text-white rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50 hover:bg-cusblue/90 hover:shadow-lg hover:shadow-cusblue/20 ${btnClass}`}
            >
              {busy ? "Menyimpan..." : "Simpan Lowongan"}
            </button>
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setFile(null);
              }}
              className={`border border-gray-200 rounded-xl px-4 py-2.5 text-sm hover:bg-gray-50 ${btnClass}`}
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100">
          <div>
            <h2 className="text-gray-900 font-bold">Daftar Lowongan</h2>
            <p className="text-gray-400 text-xs mt-0.5">{total} lowongan tersimpan</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari lowongan..."
                className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cusblue/25"
              />
            </div>
            {!form && (
              <button
                onClick={() => {
                  setForm(emptyForm);
                  setFile(null);
                  setMessage("");
                }}
                className={`inline-flex items-center gap-1.5 bg-cusblue text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cusblue/90 hover:shadow-lg hover:shadow-cusblue/20 shrink-0 ${btnClass}`}
              >
                <HiOutlinePlus className="h-4 w-4" /> Tulis Lowongan
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400 text-xs uppercase border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th className="px-5 py-3 font-semibold">Lowongan</th>
                <th className="px-5 py-3 font-semibold">Tanggal</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!ready && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-gray-400">
                    Memuat lowongan...
                  </td>
                </tr>
              )}
              {ready && filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-gray-400">
                    {list.length === 0
                      ? "Belum ada lowongan. Mulai dengan tombol Tulis Lowongan."
                      : "Tidak ada lowongan yang cocok."}
                  </td>
                </tr>
              )}
              {filtered.map((row) => (
                <tr key={row.id} className="transition-colors duration-150 hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {row.gambar_url ? (
                        <img
                          src={row.gambar_url}
                          alt={row.judul}
                          className="h-12 w-16 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-16 rounded-lg bg-cusblue/10 text-cusblue text-[10px] font-bold flex items-center justify-center shrink-0">
                          RSBP
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 line-clamp-1">{row.judul}</p>
                        <p className="text-xs text-gray-400 line-clamp-1">/{row.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                    {formatTanggal(row.published_at)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                        row.is_active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${row.is_active ? "bg-green-500" : "bg-gray-400"}`}
                      />
                      {row.is_active ? "Aktif" : "Filled"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1.5 justify-end">
                      <a
                        href={`/lowongan?slug=${row.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Lihat di website"
                        className="inline-flex items-center gap-1 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 text-gray-600 transition-all duration-200 active:scale-90"
                      >
                        <HiOutlineEye className="h-4 w-4" />
                      </a>
                      <button
                        onClick={() => {
                          setForm({
                            id: row.id,
                            judul: row.judul,
                            slug: row.slug,
                            isi: row.isi,
                            gambar_url: row.gambar_url ?? "",
                            instagram_url: row.instagram_url ?? "",
                            is_active: row.is_active,
                          });
                          setFile(null);
                          setMessage("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        title="Edit"
                        className="inline-flex items-center gap-1 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 text-gray-600 transition-all duration-200 active:scale-90"
                      >
                        <HiOutlinePencilSquare className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => hapus(row)}
                        title="Hapus"
                        className="inline-flex items-center gap-1 border border-red-100 text-red-600 rounded-lg px-2.5 py-1.5 hover:bg-red-50 transition-all duration-200 active:scale-90"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
