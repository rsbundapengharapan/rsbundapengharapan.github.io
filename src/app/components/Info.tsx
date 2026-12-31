"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineArrowRight,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineMoon,
  HiOutlineSun,
} from "react-icons/hi2";
import { supabase, supabaseReady, Jadwal } from "../../lib/supabase";
import StatusCard from "./StatusCard";

export default function Info() {
  const [todaySchedules, setTodaySchedules] = useState<Jadwal[] | null>(null);
  const currentDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const currentDay = new Date().toLocaleDateString("id-ID", { weekday: "long" }).toUpperCase();
  const currentTime = new Date().toTimeString().slice(0, 5);

  useEffect(() => {
    if (!supabaseReady) {
      setTodaySchedules([]);
      return;
    }
    let cancelled = false;
    supabase
      .from("jadwal_dokter")
      .select("*")
      .eq("day", currentDay)
      .eq("is_holiday", false)
      .order("start_time")
      .then(({ data }) => {
        if (cancelled) return;
        const rows = ((data as Jadwal[]) ?? []).filter((s) => (s.status ?? "aktif") === "aktif");
        setTodaySchedules(rows);
      });
    return () => {
      cancelled = true;
    };
  }, [currentDay]);

  const formatTime = (time: string) => time.slice(0, 5);

  const isCurrentTimeInRange = (startTime: string, endTime: string) =>
    currentTime >= startTime && currentTime <= endTime;

  return (
    <section className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Jadwal hari ini */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 sm:text-xl">
                <HiOutlineCalendarDays className="h-5 w-5 text-cusblue" />
                Jadwal Dokter Hari Ini
              </h2>
              <p className="mt-1 text-sm text-gray-500">{currentDate}</p>
            </div>
            <Link
              href="/schedule"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-cusblue transition-colors hover:bg-cusblue/5"
            >
              Semua jadwal <HiOutlineArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative mt-4">
            <div className="max-h-[400px] overflow-y-auto pr-1">
            {todaySchedules === null ? (
              <div className="space-y-3 py-1" aria-label="Memuat jadwal">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between gap-4 py-2">
                    <div className="space-y-2">
                      <div className="h-3.5 w-28 animate-pulse rounded-full bg-gray-100" />
                      <div className="h-4 w-44 animate-pulse rounded-full bg-gray-100" />
                    </div>
                    <div className="h-4 w-24 animate-pulse rounded-full bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : todaySchedules.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {todaySchedules.map((schedule) => {
                  const clinicName = schedule.clinic.replace("Poliklinik ", "");
                  const isNow = isCurrentTimeInRange(schedule.start_time, schedule.end_time);
                  return (
                    <li
                      key={schedule.id}
                      className={`flex items-center justify-between gap-4 py-3 transition-colors ${
                        isNow ? "text-cusblue" : "text-gray-900"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wide text-cusblue">
                            {clinicName}
                          </span>
                          {isNow && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Sedang praktik
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-semibold text-gray-800">
                          {schedule.doctor_name}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-gray-600">
                        {formatTime(schedule.start_time)} – {formatTime(schedule.end_time)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-sm text-gray-500">Belum ada jadwal dokter hari ini.</p>
                <Link
                  href="/schedule"
                  className="mt-2 text-sm font-semibold text-cusblue hover:underline"
                >
                  Lihat jadwal hari lain
                </Link>
              </div>
            )}
            </div>
            {todaySchedules && todaySchedules.length > 6 && (
              <div className="pointer-events-none absolute bottom-0 left-0 right-1 h-10 bg-gradient-to-t from-white to-transparent" />
            )}
          </div>
        </div>

        {/* Layanan & jam besuk */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-7">
            <h2 className="text-lg font-bold text-gray-900 sm:text-xl">Layanan</h2>
            <div className="mt-2 divide-y divide-gray-100">
              <StatusCard type="igd" title="IGD" subtitle="IGD dan Ambulance" time="24 Jam" />
              <StatusCard type="lab" title="Lab" subtitle="Pemeriksaan MCU, lab PK dan MB" time="08:00 - 16:00" />
              <StatusCard type="rad" title="Radiologi" subtitle="MCU, Rontgen, dan USG" time="08:00 - 16:00" />
            </div>
          </div>

          <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-7">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 sm:text-xl">
              <HiOutlineClock className="h-5 w-5 text-cusblue" />
              Jam Besuk
            </h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="flex items-center gap-2 text-gray-600">
                  <HiOutlineSun className="h-4 w-4 text-amber-500" /> Sesi siang
                </span>
                <span className="font-semibold tabular-nums text-gray-900">12.00 – 14.00 WIT</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="flex items-center gap-2 text-gray-600">
                  <HiOutlineMoon className="h-4 w-4 text-cusblue" /> Sesi sore/malam
                </span>
                <span className="font-semibold tabular-nums text-gray-900">17.00 – 21.00 WIT</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
