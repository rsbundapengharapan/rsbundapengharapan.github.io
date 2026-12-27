"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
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
        if (error || !data) setMessage("Profil akun tidak ditemukan. Hubungi admin.");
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
      slug: form.slug.trim() || slugify(form.judul),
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

  const inputClass = "border rounded-xl px-3 py-2 text-sm w-full";

  return (
    <main className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
      <Navbar />
      <div className="p-4">
        <div className="container mx-auto p-4 sm:p-8">
          {checking ? (
            <div className="h-64 bg-gray-200 animate-pulse rounded-3xl" />
          ) : !session ? (
            <form onSubmit={login} className="max-w-sm mx-auto bg-white rounded-3xl p-6 space-y-3">
              <h1 className="text-gray-900 text-xl font-bold">Login Admin / Petugas</h1>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                required
                className={inputClass}
              />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                type="password"
                required
                className={inputClass}
              />
              {loginError && <p className="text-sm text-red-600">{loginError}</p>}
              <button
                disabled={busy}
                className="w-full bg-cusblue text-white rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {busy ? "Memproses..." : "Login"}
              </button>
            </form>
          ) : !profile ? (
            <div className="text-center space-y-3">
              <p className="text-gray-600">{message || "Memuat profil..."}</p>
              <button onClick={logout} className="text-sm text-cusblue font-semibold">
                Logout
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <h1 className="text-gray-900 text-xl font-bold">Panel {profile.role === "admin" ? "Admin" : "Petugas"}</h1>
                  <p className="text-gray-500 text-sm">
                    {profile.username} ({profile.role})
                  </p>
                </div>
                <div className="flex gap-2">
                  {profile.role === "admin" && (
                    <>
                      <button
                        onClick={() => setTab("artikel")}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === "artikel" ? "bg-cusblue text-white" : "bg-white text-gray-700"}`}
                      >
                        Artikel
                      </button>
                      <button
                        onClick={() => setTab("akun")}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === "akun" ? "bg-cusblue text-white" : "bg-white text-gray-700"}`}
                      >
                        Akun
                      </button>
                    </>
                  )}
                  <button onClick={logout} className="bg-white text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold">
                    Logout
                  </button>
                </div>
              </div>

              {message && <p className="text-sm text-gray-600">{message}</p>}

              {tab === "akun" && profile.role === "admin" ? (
                <AkunPanel currentUserId={profile.id} />
              ) : (
                <>
                  {!form && (
                    <button
                      onClick={() => {
                        setForm(emptyForm);
                        setFile(null);
                      }}
                      className="bg-cusblue text-white rounded-xl px-4 py-2 text-sm font-semibold"
                    >
                      + Tulis Berita
                    </button>
                  )}

                  {form && (
                    <form onSubmit={saveBerita} className="bg-white rounded-3xl p-6 space-y-3">
                      <input
                        value={form.judul}
                        onChange={(e) => setForm({ ...form, judul: e.target.value })}
                        placeholder="Judul"
                        required
                        className={inputClass}
                      />
                      <input
                        value={form.slug}
                        onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        placeholder={`Slug (kosongkan untuk: ${slugify(form.judul) || "otomatis"})`}
                        className={inputClass}
                      />
                      <textarea
                        value={form.isi}
                        onChange={(e) => setForm({ ...form, isi: e.target.value })}
                        placeholder="Isi berita"
                        required
                        rows={8}
                        className={inputClass}
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                          className="text-sm"
                        />
                        {form.gambar_url && (
                          <img src={form.gambar_url} alt="preview" className="h-16 rounded-xl object-cover" />
                        )}
                      </div>
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={form.is_published}
                          onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                        />
                        Publikasikan
                      </label>
                      <div className="flex gap-2">
                        <button
                          disabled={busy}
                          className="bg-cusblue text-white rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50"
                        >
                          {busy ? "Menyimpan..." : "Simpan"}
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

                  <div className="bg-white rounded-3xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-gray-500 border-b">
                        <tr>
                          <th className="p-4">Judul</th>
                          <th className="p-4">Tanggal</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-4 text-gray-500">
                              Belum ada berita.
                            </td>
                          </tr>
                        )}
                        {list.map((berita) => (
                          <tr key={berita.id} className="border-b last:border-0">
                            <td className="p-4 font-semibold text-gray-800">{berita.judul}</td>
                            <td className="p-4 text-gray-500">{formatTanggal(berita.published_at)}</td>
                            <td className="p-4">
                              <span
                                className={`px-2 py-1 rounded-lg text-xs font-semibold ${berita.is_published ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                              >
                                {berita.is_published ? "Publik" : "Draft"}
                              </span>
                            </td>
                            <td className="p-4 flex gap-2">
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
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
