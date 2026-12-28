"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { HiOutlinePlus, HiOutlineMagnifyingGlass, HiOutlineArrowRightOnRectangle } from "react-icons/hi2";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { supabase, supabaseReady, Berita, Staff, slugify, formatTanggal } from "../../lib/supabase";
import AkunPanel from "./AkunPanel";

type FormState = {
  id?: string;
  judul: string;
  slug: string;
  isi: string;
  gambar_url: string;
  is_published: boolean;
};

const emptyForm: FormState = { judul: "", slug: "", isi: "", gambar_url: "", is_published: false };
const inputClass = "border rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-cusblue/30";

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [profile, setProfile] = useState<Staff | null>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);

  const [tab, setTab] = useState<"artikel" | "akun">("artikel");
  const [list, setList] = useState<Berita[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setProfile(null);
      return;
    }
    supabase
      .from("profiles")
      .select("id, username, role, created_at")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setMessage(`Gagal memuat profil: ${error.message}`);
        else if (!data) setMessage("Profil akun tidak ditemukan. Jalankan SQL perbaikan (002_grants.sql) atau hubungi admin.");
        else setProfile(data as Staff);
      });
  }, [session]);

  const loadBerita = useCallback(async () => {
    const { data, error } = await supabase
      .from("berita")
      .select("*")
      .order("published_at", { ascending: false });
    if (error) setMessage(error.message);
    else setList((data as Berita[]) ?? []);
  }, []);

  useEffect(() => {
    if (session && profile) loadBerita();
  }, [session, profile, loadBerita]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseReady) {
      setLoginError("Supabase belum dikonfigurasi.");
      return;
    }
    setBusy(true);
    setLoginError("");
    const input = username.trim().toLowerCase();
    const email = input.includes("@") ? input : `${input}@rsbp.local`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setLoginError("Username atau password salah.");
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setList([]);
    setForm(null);
    setMessage("");
  };

  const saveBerita = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setMessage("");

    let gambar_url = form.gambar_url.trim() || null;
    if (file) {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("berita").upload(path, file);
      if (uploadError) {
        setBusy(false);
        setMessage(`Upload gambar gagal: ${uploadError.message}`);
        return;
      }
      gambar_url = supabase.storage.from("berita").getPublicUrl(path).data.publicUrl;
    }

    const payload = {
      judul: form.judul.trim(),
      slug: slugify(form.slug) || slugify(form.judul),
      isi: form.isi,
      gambar_url,
      is_published: form.is_published,
    };

    const { error } = form.id
      ? await supabase.from("berita").update(payload).eq("id", form.id)
      : await supabase.from("berita").insert(payload);

    setBusy(false);
    if (error) {
      setMessage(error.message.includes("duplicate") ? "Slug sudah dipakai berita lain." : error.message);
      return;
    }
    setMessage(form.id ? "Berita diperbarui." : "Berita ditambahkan.");
    setForm(null);
    setFile(null);
    loadBerita();
  };

  const deleteBerita = async (berita: Berita) => {
    if (!window.confirm(`Hapus berita "${berita.judul}"?`)) return;
    const { error } = await supabase.from("berita").delete().eq("id", berita.id);
    if (error) setMessage(error.message);
    else {
      setMessage("Berita dihapus.");
      loadBerita();
    }
  };

  const total = list.length;
  const publik = list.filter((b) => b.is_published).length;
  const draft = total - publik;
  const filtered = list.filter((b) =>
    `${b.judul} ${b.slug}`.toLowerCase().includes(search.toLowerCase())
  );

  const statCards = [
    { label: "Total Berita", value: total, color: "text-gray-900" },
    { label: "Publik", value: publik, color: "text-green-600" },
    { label: "Draft", value: draft, color: "text-amber-600" },
  ];

  return (
    <main className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
      <Navbar />
      <div className="p-4">
        <div className="container mx-auto p-4 sm:p-8">
          {checking ? (
            <div className="h-64 bg-gray-200 animate-pulse rounded-3xl" />
          ) : !session ? (
            <form onSubmit={login} className="max-w-sm mx-auto bg-white rounded-3xl p-8 space-y-4 mt-8">
              <div className="text-center">
                <h1 className="text-gray-900 text-xl font-bold">Login Staff</h1>
                <p className="text-gray-500 text-sm mt-1">Admin &amp; Petugas RS Bunda Pengharapan</p>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">Username</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username"
                  autoComplete="username"
                  required
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600">Password</label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  type="password"
                  autoComplete="current-password"
                  required
                  className={inputClass}
                />
              </div>
              {loginError && <p className="text-sm text-red-600">{loginError}</p>}
              <button
                disabled={busy}
                className="w-full bg-cusblue text-white rounded-xl px-3 py-2.5 text-sm font-semibold disabled:opacity-50 hover:bg-cusblue/90"
              >
                {busy ? "Memproses..." : "Login"}
              </button>
            </form>
          ) : !profile ? (
            <div className="text-center space-y-3 py-10">
              <p className="text-gray-600">{message || "Memuat profil..."}</p>
              <button onClick={logout} className="text-sm text-cusblue font-semibold">
                Logout
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Header */}
              <div className="bg-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-cusblue text-white flex items-center justify-center font-bold uppercase">
                    {profile.username.slice(0, 2)}
                  </div>
                  <div>
                    <h1 className="text-gray-900 text-lg font-bold leading-tight">Dashboard</h1>
                    <p className="text-gray-500 text-sm">
                      {profile.username} &middot;{" "}
                      <span
                        className={`font-semibold ${profile.role === "admin" ? "text-cusblue" : "text-gray-600"}`}
                      >
                        {profile.role === "admin" ? "Admin" : "Petugas"}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 border rounded-xl px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <HiOutlineArrowRightOnRectangle className="h-4 w-4" /> Logout
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setTab("artikel")}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "artikel" ? "bg-cusblue text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                >
                  Artikel
                </button>
                {profile.role === "admin" && (
                  <button
                    onClick={() => setTab("akun")}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === "akun" ? "bg-cusblue text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                  >
                    Akun
                  </button>
                )}
              </div>

              {message && (
                <div className="bg-white border-l-4 border-cusblue rounded-xl px-4 py-3 text-sm text-gray-700">
                  {message}
                </div>
              )}

              {tab === "akun" && profile.role === "admin" ? (
                <AkunPanel currentUserId={profile.id} />
              ) : (
                <>
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    {statCards.map((s) => (
                      <div key={s.label} className="bg-white rounded-3xl p-5">
                        <p className="text-gray-500 text-xs">{s.label}</p>
                        <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Form */}
                  {form && (
                    <form onSubmit={saveBerita} className="bg-white rounded-3xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-gray-900 font-bold">{form.id ? "Edit Berita" : "Tulis Berita Baru"}</h2>
                        <button
                          type="button"
                          onClick={() => {
                            setForm(null);
                            setFile(null);
                          }}
                          className="text-sm text-gray-500 hover:text-gray-800"
                        >
                          Tutup
                        </button>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600">Judul</label>
                        <input
                          value={form.judul}
                          onChange={(e) => setForm({ ...form, judul: e.target.value })}
                          placeholder="Judul berita"
                          required
                          className={inputClass}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600">Slug URL</label>
                        <input
                          value={form.slug}
                          onChange={(e) => setForm({ ...form, slug: e.target.value })}
                          placeholder={slugify(form.judul) || "otomatis-dari-judul"}
                          className={inputClass}
                        />
                        <p className="text-xs text-gray-400">Kosongkan untuk dibuat otomatis dari judul.</p>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600">Isi Berita</label>
                        <textarea
                          value={form.isi}
                          onChange={(e) => setForm({ ...form, isi: e.target.value })}
                          placeholder="Tulis isi berita..."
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
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={form.is_published}
                          onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                          className="h-4 w-4 accent-cusblue"
                        />
                        Publikasikan (tampil di website)
                      </label>
                      <div className="flex gap-2">
                        <button
                          disabled={busy}
                          className="bg-cusblue text-white rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
                        >
                          {busy ? "Menyimpan..." : "Simpan Berita"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm(null);
                            setFile(null);
                          }}
                          className="border rounded-xl px-4 py-2 text-sm"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List */}
                  <div className="bg-white rounded-3xl overflow-hidden">
                    <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b">
                      <div className="relative w-full sm:w-64">
                        <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Cari artikel..."
                          className="w-full border rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cusblue/30"
                        />
                      </div>
                      {!form && (
                        <button
                          onClick={() => {
                            setForm(emptyForm);
                            setFile(null);
                            setMessage("");
                          }}
                          className="inline-flex items-center gap-2 bg-cusblue text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cusblue/90"
                        >
                          <HiOutlinePlus className="h-4 w-4" /> Tulis Berita
                        </button>
                      )}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-gray-500 border-b bg-gray-50/50">
                          <tr>
                            <th className="p-4">Berita</th>
                            <th className="p-4">Tanggal</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.length === 0 && (
                            <tr>
                              <td colSpan={4} className="p-8 text-center text-gray-500">
                                {list.length === 0 ? "Belum ada berita. Mulai dengan tombol Tulis Berita." : "Tidak ada artikel yang cocok."}
                              </td>
                            </tr>
                          )}
                          {filtered.map((berita) => (
                            <tr key={berita.id} className="border-b last:border-0 hover:bg-gray-50/50">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  {berita.gambar_url ? (
                                    <img
                                      src={berita.gambar_url}
                                      alt={berita.judul}
                                      className="h-12 w-16 rounded-lg object-cover shrink-0"
                                    />
                                  ) : (
                                    <div className="h-12 w-16 rounded-lg bg-cusblue/10 text-cusblue text-[10px] font-bold flex items-center justify-center text-center shrink-0">
                                      RSBP
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-semibold text-gray-800 line-clamp-1">{berita.judul}</p>
                                    <p className="text-xs text-gray-400 line-clamp-1">/{berita.slug}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 text-gray-500 whitespace-nowrap">{formatTanggal(berita.published_at)}</td>
                              <td className="p-4">
                                <span
                                  className={`px-2 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${berita.is_published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                                >
                                  {berita.is_published ? "Publik" : "Draft"}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2">
                                  {berita.is_published && (
                                    <a
                                      href={`/berita?slug=${berita.slug}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="border rounded-lg px-3 py-1 hover:bg-gray-50 whitespace-nowrap"
                                    >
                                      Lihat
                                    </a>
                                  )}
                                  <button
                                    onClick={() => {
                                      setForm({
                                        id: berita.id,
                                        judul: berita.judul,
                                        slug: berita.slug,
                                        isi: berita.isi,
                                        gambar_url: berita.gambar_url ?? "",
                                        is_published: berita.is_published,
                                      });
                                      setFile(null);
                                      setMessage("");
                                      window.scrollTo({ top: 0, behavior: "smooth" });
                                    }}
                                    className="border rounded-lg px-3 py-1 hover:bg-gray-50"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => deleteBerita(berita)}
                                    className="border border-red-200 text-red-600 rounded-lg px-3 py-1 hover:bg-red-50"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </main>
  );
}
