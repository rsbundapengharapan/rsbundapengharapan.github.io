"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlineArrowRightOnRectangle,
  HiOutlineNewspaper,
  HiOutlineUsers,
  HiOutlineGlobeAlt,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineDocumentText,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineCalendarDays,
} from "react-icons/hi2";
import {
  supabase,
  supabaseReady,
  Berita,
  Staff,
  slugify,
  formatTanggal,
  igShortcode,
  bersihkanCaption,
} from "../../lib/supabase";
import AkunPanel from "./AkunPanel";
import JadwalPanel from "./JadwalPanel";

declare global {
  interface Window {
    hcaptcha?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

type FormState = {
  id?: string;
  judul: string;
  slug: string;
  isi: string;
  gambar_url: string;
  instagram_url: string;
  is_published: boolean;
};

const emptyForm: FormState = { judul: "", slug: "", isi: "", gambar_url: "", instagram_url: "", is_published: false };

const compressToWebp = async (blob: Blob, filename: string, maxDim = 1280, quality = 0.78) => {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const webp = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  if (!webp) throw new Error("Gagal kompres webp");
  return new File([webp], filename, { type: "image/webp" });
};
const inputClass =
  "border border-gray-200 rounded-xl px-3 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-cusblue/25 focus:border-cusblue/50";

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [profile, setProfile] = useState<Staff | null>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY || "";
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaEl = useRef<HTMLDivElement>(null);
  const captchaWidget = useRef<string | null>(null);

  const [tab, setTab] = useState<"artikel" | "akun" | "jadwal">("artikel");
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
    if (checking || session || !siteKey || !captchaEl.current) return;
    const render = () => {
      if (!window.hcaptcha || !captchaEl.current || captchaWidget.current) return;
      captchaWidget.current = window.hcaptcha.render(captchaEl.current, {
        sitekey: siteKey,
        callback: (token: string) => setCaptchaToken(token),
        "expired-callback": () => setCaptchaToken(""),
        "error-callback": () => setCaptchaToken(""),
      });
    };
    if (window.hcaptcha) {
      render();
      return;
    }
    let script = document.querySelector<HTMLScriptElement>("script[data-hcaptcha]");
    if (!script) {
      script = document.createElement("script");
      script.src = "https://js.hcaptcha.com/1/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.setAttribute("data-hcaptcha", "1");
      script.onload = render;
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", render);
    }
    return () => {
      script?.removeEventListener("load", render);
    };
  }, [checking, session, siteKey]);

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
    if (siteKey && !captchaToken) {
      setLoginError("Selesaikan verifikasi captcha dulu.");
      return;
    }
    setBusy(true);
    setLoginError("");
    const input = username.trim().toLowerCase();
    const email = input.includes("@") ? input : `${input}@rsbp.local`;
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: siteKey ? { captchaToken } : undefined,
    });
    setBusy(false);
    if (error) {
      setLoginError(
        error.message.toLowerCase().includes("captcha")
          ? "Verifikasi captcha gagal. Coba ulangi."
          : "Username atau password salah."
      );
      setCaptchaToken("");
      if (captchaWidget.current) window.hcaptcha?.reset(captchaWidget.current);
    }
  };

  const logout = async () => {
    captchaWidget.current = null;
    setCaptchaToken("");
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
      instagram_url: form.instagram_url.trim() || null,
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

  const tarikIg = async () => {
    if (!form) return;
    const url = form.instagram_url.trim();
    if (!igShortcode(url)) {
      setMessage("Tempel URL postingan Instagram yang valid, contoh https://www.instagram.com/p/xxxx/");
      return;
    }
    if (form.isi.trim() && !window.confirm("Ganti isi berita dengan caption Instagram?")) return;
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

  const stats = [
    {
      label: "Total Berita",
      value: total,
      icon: <HiOutlineDocumentText className="h-5 w-5" />,
      iconBg: "bg-cusblue/10 text-cusblue",
    },
    {
      label: "Publik",
      value: publik,
      icon: <HiOutlineCheckCircle className="h-5 w-5" />,
      iconBg: "bg-green-100 text-green-600",
    },
    {
      label: "Draft",
      value: draft,
      icon: <HiOutlineClock className="h-5 w-5" />,
      iconBg: "bg-amber-100 text-amber-600",
    },
  ];

  if (checking) {
    return (
      <main className="min-h-screen bg-[#EEF1F5] font-avenir flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-4 border-cusblue/20 border-t-cusblue animate-spin" />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-[#EEF1F5] font-avenir flex items-center justify-center p-4">
        <form
          onSubmit={login}
          className="w-full max-w-sm bg-white rounded-3xl shadow-sm p-8 space-y-5"
        >
          <div className="text-center space-y-2">
            <img src="/logo.png" alt="RS Bunda Pengharapan" className="h-16 w-16 mx-auto" />
            <h1 className="text-gray-900 text-xl font-bold">Dashboard RSBP</h1>
            <p className="text-gray-500 text-sm">Login Admin &amp; Petugas</p>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-600">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              autoComplete="username"
              required
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-600">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
            />
          </div>
          {siteKey ? (
            <div ref={captchaEl} className="flex justify-center" />
          ) : (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2">
              CAPTCHA belum dikonfigurasi (NEXT_PUBLIC_HCAPTCHA_SITE_KEY).
            </p>
          )}
          {loginError && (
            <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">{loginError}</p>
          )}
          <button
            disabled={busy}
            className="w-full bg-cusblue text-white rounded-xl px-3 py-2.5 text-sm font-semibold disabled:opacity-50 hover:bg-cusblue/90 transition-colors"
          >
            {busy ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#EEF1F5] font-avenir flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-sm p-8 text-center space-y-4 max-w-md">
          <p className="text-gray-600 text-sm">{message || "Memuat profil..."}</p>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 border rounded-xl px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <HiOutlineArrowRightOnRectangle className="h-4 w-4" /> Logout
          </button>
        </div>
      </main>
    );
  }

  const initials = profile.username.slice(0, 2).toUpperCase();

  return (
    <main className="min-h-screen bg-[#EEF1F5] font-avenir md:flex">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-100 p-5 sticky top-0 h-screen shrink-0">
        <div className="flex items-center gap-3 px-2 pb-6 border-b border-gray-100">
          <img src="/logo.png" alt="RSBP" className="h-10 w-10" />
          <div>
            <p className="text-gray-900 font-bold text-sm leading-tight">RSBP Dashboard</p>
            <p className="text-gray-400 text-xs">Panel Manajemen</p>
          </div>
        </div>

        <div className="pt-5 space-y-1">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Menu</p>
          <button
            onClick={() => setTab("artikel")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              tab === "artikel"
                ? "bg-cusblue text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <HiOutlineNewspaper className="h-5 w-5" /> Artikel
          </button>
          <button
            onClick={() => setTab("jadwal")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              tab === "jadwal"
                ? "bg-cusblue text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <HiOutlineCalendarDays className="h-5 w-5" /> Jadwal Dokter
          </button>
          {profile.role === "admin" && (
            <button
              onClick={() => setTab("akun")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                tab === "akun"
                  ? "bg-cusblue text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <HiOutlineUsers className="h-5 w-5" /> Akun
            </button>
          )}
        </div>

        <div className="mt-auto space-y-2">
          <a
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            <HiOutlineGlobeAlt className="h-5 w-5" /> Lihat Website
          </a>
          <div className="flex items-center gap-3 bg-cuswhite rounded-2xl p-3">
            <div className="h-9 w-9 rounded-full bg-cusblue text-white flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-gray-900 text-sm font-semibold truncate">{profile.username}</p>
              <p className="text-gray-500 text-xs capitalize">{profile.role}</p>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="text-gray-400 hover:text-red-600 p-1"
            >
              <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Konten */}
      <div className="flex-1 min-w-0">
        <header className="bg-white border-b border-gray-100 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="RSBP" className="h-9 w-9 md:hidden" />
            <div>
              <h1 className="text-gray-900 text-lg font-bold leading-tight">
                {tab === "artikel"
                  ? "Dashboard Artikel"
                  : tab === "jadwal"
                    ? "Jadwal Dokter"
                    : "Kelola Akun"}
              </h1>
              <p className="text-gray-400 text-xs">
                Selamat datang, {profile.username} &middot; {profile.role === "admin" ? "Admin" : "Petugas"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setTab("artikel")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === "artikel" ? "bg-cusblue text-white" : "bg-white border text-gray-600"}`}
            >
              Artikel
            </button>
            <button
              onClick={() => setTab("jadwal")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === "jadwal" ? "bg-cusblue text-white" : "bg-white border text-gray-600"}`}
            >
              Jadwal
            </button>
            {profile.role === "admin" && (
              <button
                onClick={() => setTab("akun")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${tab === "akun" ? "bg-cusblue text-white" : "bg-white border text-gray-600"}`}
              >
                Akun
              </button>
            )}
            <button onClick={logout} className="p-2 text-gray-500 hover:text-red-600 border rounded-lg">
              <HiOutlineArrowRightOnRectangle className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-8 space-y-6">
          {message && (
            <div className="bg-white border-l-4 border-cusblue rounded-xl px-4 py-3 text-sm text-gray-700 shadow-sm">
              {message}
            </div>
          )}

          {tab === "jadwal" ? (
            <JadwalPanel />
          ) : tab === "akun" && profile.role === "admin" ? (
            <AkunPanel currentUserId={profile.id} />
          ) : (
            <>
              {/* Statistik */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {stats.map((s) => (
                  <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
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

              {/* Form artikel */}
              {form && (
                <form onSubmit={saveBerita} className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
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
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-gray-600">Judul</label>
                      <input
                        value={form.judul}
                        onChange={(e) => setForm({ ...form, judul: e.target.value })}
                        placeholder="Judul berita"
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
                        className="shrink-0 border border-cusblue text-cusblue rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cusblue/5 disabled:opacity-50"
                      >
                        {busy ? "Menarik..." : "Tarik Caption"}
                      </button>
                    </div>
                    <p className="text-xs text-gray-400">
                      Caption otomatis masuk ke Isi Berita tanpa hashtag &amp; mention, thumbnail diambil &amp; dikompres ke webp. Untuk video/reels ditambahkan baris &ldquo;Video : URL&rdquo; dan videonya tampil via embed Instagram.
                    </p>
                  </div>
                  <div className="space-y-1.5">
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
                      className="bg-cusblue text-white rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50 hover:bg-cusblue/90"
                    >
                      {busy ? "Menyimpan..." : "Simpan Berita"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(null);
                        setFile(null);
                      }}
                      className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}

              {/* Tabel artikel */}
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100">
                  <div>
                    <h2 className="text-gray-900 font-bold">Daftar Berita</h2>
                    <p className="text-gray-400 text-xs mt-0.5">{total} artikel tersimpan</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-56">
                      <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari artikel..."
                        className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cusblue/25"
                      />
                    </div>
                    {!form && (
                      <button
                        onClick={() => {
                          setForm(emptyForm);
                          setFile(null);
                          setMessage("");
                        }}
                        className="inline-flex items-center gap-1.5 bg-cusblue text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cusblue/90 shrink-0"
                      >
                        <HiOutlinePlus className="h-4 w-4" /> Tulis Berita
                      </button>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-gray-400 text-xs uppercase border-b border-gray-100 bg-gray-50/60">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Berita</th>
                        <th className="px-5 py-3 font-semibold">Tanggal</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filtered.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-5 py-12 text-center text-gray-400">
                            {list.length === 0
                              ? "Belum ada berita. Mulai dengan tombol Tulis Berita."
                              : "Tidak ada artikel yang cocok."}
                          </td>
                        </tr>
                      )}
                      {filtered.map((berita) => (
                        <tr key={berita.id} className="hover:bg-gray-50/50">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {berita.gambar_url ? (
                                <img
                                  src={berita.gambar_url}
                                  alt={berita.judul}
                                  className="h-12 w-16 rounded-lg object-cover shrink-0"
                                />
                              ) : (
                                <div className="h-12 w-16 rounded-lg bg-cusblue/10 text-cusblue text-[10px] font-bold flex items-center justify-center shrink-0">
                                  RSBP
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-semibold text-gray-800 line-clamp-1">{berita.judul}</p>
                                <p className="text-xs text-gray-400 line-clamp-1">/{berita.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                            {formatTanggal(berita.published_at)}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                                berita.is_published
                                  ? "bg-green-50 text-green-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${berita.is_published ? "bg-green-500" : "bg-amber-500"}`}
                              />
                              {berita.is_published ? "Publik" : "Draft"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex gap-1.5 justify-end">
                              {berita.is_published && (
                                <a
                                  href={`/berita?slug=${berita.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Lihat di website"
                                  className="inline-flex items-center gap-1 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 text-gray-600"
                                >
                                  <HiOutlineEye className="h-4 w-4" />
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
                                    instagram_url: berita.instagram_url ?? "",
                                    is_published: berita.is_published,
                                  });
                                  setFile(null);
                                  setMessage("");
                                  window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                title="Edit"
                                className="inline-flex items-center gap-1 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 text-gray-600"
                              >
                                <HiOutlinePencilSquare className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => deleteBerita(berita)}
                                title="Hapus"
                                className="inline-flex items-center gap-1 border border-red-100 text-red-600 rounded-lg px-2.5 py-1.5 hover:bg-red-50"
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
            </>
          )}
        </div>
      </div>
    </main>
  );
}
