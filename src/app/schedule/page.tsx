"use client";

import { useEffect, useState } from "react";
import { HiOutlineClock } from "react-icons/hi2";
import Navbar from "../components/Navbar";
import Call from "../components/Call";
import Footer from "../components/Footer";
import { supabase, supabaseReady, Jadwal, STATUS_PRAKTIK } from "../../lib/supabase";

const daysOfWeek = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];

const formatTime = (time: string) => time.slice(0, 5);

export default function Schedule() {
  const [schedules, setSchedules] = useState<Jadwal[] | null>(null);
  const [error, setError] = useState("");
  const today = new Date().toLocaleDateString("id-ID", { weekday: "long" }).toUpperCase();

  useEffect(() => {
    if (!supabaseReady) {
      setError("Layanan jadwal belum dikonfigurasi.");
      return;
    }
    supabase
      .from("jadwal_dokter")
      .select("*")
      .then(({ data, error }) => {
        if (error) setError("Gagal memuat jadwal dokter.");
        else setSchedules(((data as Jadwal[]) ?? []).sort((a, b) => a.start_time.localeCompare(b.start_time)));
      });
  }, []);

  return (
    <main className="mx-auto my-2 min-h-screen w-[calc(100%-1rem)] max-w-7xl rounded-3xl bg-cuswhite font-avenir sm:my-4 sm:w-[calc(100%-2rem)]">
      <Navbar />
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Jadwal Dokter</h1>
          <p className="mt-1 text-sm text-gray-500 sm:text-base">Jadwal praktik dokter di RS Bunda Pengharapan.</p>
        </div>

        {error && (
          <div className="rounded-3xl border border-gray-100 bg-white p-6 text-sm text-gray-600">{error}</div>
        )}

        {!schedules && !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {daysOfWeek.map((day) => (
              <div key={day} className="rounded-3xl border border-gray-100 bg-white p-5">
                <div className="h-5 w-20 animate-pulse rounded-full bg-gray-100" />
                <div className="mt-5 space-y-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-3.5 w-24 animate-pulse rounded-full bg-gray-100" />
                      <div className="h-4 w-44 animate-pulse rounded-full bg-gray-100" />
                      <div className="h-3.5 w-28 animate-pulse rounded-full bg-gray-100" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {schedules && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {daysOfWeek.map((day) => {
              const isToday = day === today;
              const daySchedules = schedules
                .filter((schedule) => schedule.day === day && !schedule.is_holiday && schedule.status !== "libur")
                .sort((a, b) => a.start_time.localeCompare(b.start_time));
              return (
                <section
                  key={day}
                  className={`rounded-3xl border bg-white p-5 sm:p-6 ${
                    isToday ? "border-cusblue/40" : "border-gray-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold tracking-wide text-gray-900">{day}</h2>
                    {isToday && (
                      <span className="rounded-full bg-cusblue px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Hari ini
                      </span>
                    )}
                  </div>

                  {daySchedules.length === 0 ? (
                    <p className="py-8 text-center text-sm text-gray-500">Tidak ada jadwal.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-gray-100">
                      {daySchedules.map((schedule) => {
                        const status =
                          schedule.status && schedule.status !== "aktif"
                            ? STATUS_PRAKTIK.find((s) => s.value === schedule.status)
                            : null;
                        return (
                          <li key={schedule.id} className="py-3.5 first:pt-2 last:pb-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold uppercase tracking-wide text-cusblue">
                                {schedule.clinic.replace("Poliklinik ", "")}
                              </span>
                              {status && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${status.badge}`}
                                >
                                  {status.label}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-sm font-semibold leading-snug text-gray-900">
                              {schedule.doctor_name}
                            </p>
                            <p className="mt-1.5 flex items-center gap-1.5 text-sm tabular-nums text-gray-600">
                              <HiOutlineClock className="h-4 w-4 text-gray-400" />
                              {formatTime(schedule.start_time)} – {formatTime(schedule.end_time)}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
      <Call />
      <Footer />
    </main>
  );
}
