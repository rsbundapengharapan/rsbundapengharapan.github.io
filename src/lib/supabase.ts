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
  is_published: boolean;
  published_at: string;
  created_at: string;
};

export type Staff = {
  id: string;
  username: string;
  role: "admin" | "petugas";
  created_at: string;
};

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
};

export const HARI = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"];

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
