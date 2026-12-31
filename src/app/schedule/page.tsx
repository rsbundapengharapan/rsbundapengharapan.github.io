"use client";

import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Call from "../components/Call";
import Footer from "../components/Footer";
import { supabase, supabaseReady, Jadwal, STATUS_PRAKTIK } from "../../lib/supabase";

const daysOfWeek = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];

const formatTime = (time: string) => time.slice(0, 5);

export default function Schedule() {
  const [schedules, setSchedules] = useState<Jadwal[] | null>(null);
  const [error, setError] = useState("");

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
    <div className="min-h-screen max-w-7xl mx-auto bg-cuswhite rounded-3xl m-2 font-avenir">
      <Navbar />
      <div className="p-4">
        <div className="container mx-auto p-8">
          <h1 className="text-gray-900 text-xl font-bold mb-4">Jadwal Dokter</h1>
          {error && <p className="text-gray-500">{error}</p>}
          {!schedules && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          )}
          {schedules && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {daysOfWeek.map((day) => (
                <div key={day} className="bg-gray-100 p-4 rounded-2xl">
                  <h3 className="text-gray-900 font-bold mb-2">{day}</h3>
                  <ul>
                    {schedules
                      .filter((schedule) => schedule.day === day && !schedule.is_holiday && schedule.status !== "libur")
                      .map((schedule) => {
                        const status = schedule.status && schedule.status !== "aktif"
                          ? STATUS_PRAKTIK.find((s) => s.value === schedule.status)
                          : null;
                        return (
                          <li key={schedule.id} className="text-gray-800 text-sm mb-2">
                            <span className="font-bold">{schedule.clinic.replace("Poliklinik ", "Poli ")}</span>
                            {status && (
                              <span className={`ml-2 inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${status.badge}`}>
                                {status.label}
                              </span>
                            )}
                            <br />
                            <span>{schedule.doctor_name}</span>
                            <br />
                            <span className="bg-gray-200 rounded-lg">
                              {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                            </span>
                            <br />
                            <br />
                          </li>
                        );
                      })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Call />
      <Footer />
    </div>
  );
}
