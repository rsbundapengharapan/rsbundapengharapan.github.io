import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

export const supabase = createClient(url, key);

// false -> tampilkan pesan "belum dikonfigurasi" alih-alih error mentah
export const supabaseReady = !url.includes("placeholder") && key !== "placeholder";

export type Berita = {
  id: string;
  slug: string;
  judul: string;
  isi: string;
  gambar_url: string | null;
  instagram_url: string | null;
  is_published: boolean;
  published_at: string;
  created_at: string;
};

export type Lowongan = {
  id: string;
  slug: string;
  judul: string;
  isi: string;
  gambar_url: string | null;
  instagram_url: string | null;
  is_active: boolean;
  published_at: string;
  created_at: string;
};

export type Staff = {
  id: string;
  username: string;
  role: "admin" | "petugas";
  created_at: string;
};

export type StatusPraktik = "aktif" | "cuti" | "libur";

export type Jadwal = {
  id: string;
  doctor_id: string;
  doctor_name: string;
  day: string;
  start_time: string;
  end_time: string;
  clinic: string;
  quota: number;
  is_holiday: boolean;
  status: StatusPraktik;
};

export const HARI = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"];

export const STATUS_PRAKTIK: { value: StatusPraktik; label: string; badge: string }[] = [
  { value: "aktif", label: "Aktif", badge: "bg-emerald-50 text-emerald-700" },
  { value: "cuti", label: "Cuti", badge: "bg-amber-50 text-amber-700" },
  { value: "libur", label: "Libur", badge: "bg-gray-100 text-gray-500" },
];

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export const igShortcode = (url: string) =>
  url.match(/instagram\.com\/(?:p|reels?|tv)\/([A-Za-z0-9_-]+)/)?.[1] ?? "";

export const igEmbedUrl = (url: string) => {
  const code = igShortcode(url);
  return code ? `https://www.instagram.com/p/${code}/embed` : "";
};

export const bersihkanCaption = (text: string) =>
  text
    .replace(/#[^\s#]+/g, "")
    .replace(/@[a-zA-Z0-9._]+/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
