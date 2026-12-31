"use client";

import { useEffect, useState } from "react";
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from "react-icons/hi2";
import { supabase, supabaseReady, Jadwal, HARI, STATUS_PRAKTIK, StatusPraktik, slugify } from "../../lib/supabase";

type FormState = {
  id?: string;
  doctor_id: string;
  doctor_name: string;
  day: string;
  start_time: string;
  end_time: string;
  clinic: string;
  quota: number;
  status: StatusPraktik;
};

const emptyForm: FormState = {
  doctor_id: "",
  doctor_name: "",
  day: "SENIN",
  start_time: "08:00",
  end_time: "14:00",
  clinic: "",
  quota: 20,
  status: "aktif",
};

const inputClass =
  "border border-gray-200 rounded-xl px-3 py-2 text-sm w-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cusblue/25";

const btnClass = "transition-all duration-200 active:scale-95 disabled:active:scale-100";

const sortJadwal = (a: Jadwal, b: Jadwal) =>
  HARI.indexOf(a.day) - HARI.indexOf(b.day) ||
  a.start_time.localeCompare(b.start_time) ||
  a.doctor_name.localeCompare(b.doctor_name);

export default function JadwalPanel() {
  const [list, setList] = useState<Jadwal[]>([]);
  const [form, setForm] = useState<FormState | null>(null);
  const [filterDay, setFilterDay] = useState("");
  const [filterDoctor, setFilterDoctor] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<StatusPraktik | "">("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  const load = async () => {
    if (!supabaseReady) {
      setMessage("Supabase belum dikonfigurasi.");
      setReady(true);
      return;
    }
    const { data, error } = await supabase.from("jadwal_dokter").select("*");
    setReady(true);
    if (error) setMessage(error.message);
    else {
      const rows = ((data as Jadwal[]) ?? []).sort(sortJadwal);
      setList(rows);
      setSelected((prev) => prev.filter((id) => rows.some((r) => r.id === id)));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.doctor_name.trim() || !form.clinic.trim()) {
      setMessage("Nama dokter dan poli wajib diisi.");
      return;
    }
    setBusy(true);
    setMessage("");
    const payload = {
      doctor_id: form.doctor_id.trim() || slugify(form.doctor_name).replace(/-/g, "."),
      doctor_name: form.doctor_name.trim(),
      day: form.day,
      start_time: form.start_time,
      end_time: form.end_time,
      clinic: form.clinic.trim(),
      quota: Number(form.quota) || 0,
      status: form.status,
      is_holiday: form.status === "libur",
    };
    const { error } = form.id
      ? await supabase.from("jadwal_dokter").update(payload).eq("id", form.id)
      : await supabase.from("jadwal_dokter").insert(payload);
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(form.id ? "Jadwal diperbarui." : "Jadwal ditambahkan.");
    setForm(null);
    load();
  };

  const hapus = async (row: Jadwal) => {
    if (!window.confirm(`Hapus jadwal ${row.doctor_name} (${row.day})?`)) return;
    const { error } = await supabase.from("jadwal_dokter").delete().eq("id", row.id);
    if (error) setMessage(error.message);
    else {
      setMessage("Jadwal dihapus.");
      load();
    }
  };

  const toggleSelect = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const bulkUpdateStatus = async () => {
    if (!bulkStatus || selected.length === 0) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase
      .from("jadwal_dokter")
      .update({ status: bulkStatus, is_holiday: bulkStatus === "libur" })
      .in("id", selected);
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    const label = STATUS_PRAKTIK.find((s) => s.value === bulkStatus)?.label ?? bulkStatus;
    setMessage(`${selected.length} jadwal diubah ke status ${label}.`);
    setBulkStatus("");
    setSelected([]);
    load();
  };

  const bulkDelete = async () => {
    if (selected.length === 0) return;
    if (!window.confirm(`Hapus ${selected.length} jadwal terpilih?`)) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.from("jadwal_dokter").delete().in("id", selected);
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(`${selected.length} jadwal dihapus.`);
    setSelected([]);
    load();
  };

  const doctors = Array.from(new Map(list.map((r) => [r.doctor_id, r.doctor_name])).entries()).sort((a, b) =>
    a[1].localeCompare(b[1])
  );
  const filtered = list.filter(
    (r) => (!filterDay || r.day === filterDay) && (!filterDoctor || r.doctor_id === filterDoctor)
  );
  const allFilteredSelected = filtered.length > 0 && filtered.every((r) => selected.includes(r.id));

  const toggleAllFiltered = () => {
    if (allFilteredSelected) {
      const ids = new Set(filtered.map((r) => r.id));
      setSelected((prev) => prev.filter((id) => !ids.has(id)));
    } else {
      setSelected((prev) => Array.from(new Set([...prev, ...filtered.map((r) => r.id)])));
    }
  };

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

      {form && (
        <form onSubmit={save} className="bg-white rounded-2xl p-6 shadow-sm space-y-4 animate-slide-down">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-900 font-bold">{form.id ? "Edit Jadwal Dokter" : "Tambah Jadwal Dokter"}</h2>
            <button type="button" onClick={() => setForm(null)} className="text-sm text-gray-500 hover:text-gray-800 transition-colors duration-200">
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Nama Dokter</label>
              <input
                value={form.doctor_name}
                onChange={(e) => setForm({ ...form, doctor_name: e.target.value })}
                placeholder="dr. Nama Dokter, Sp.X"
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">ID Dokter (opsional)</label>
              <input
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                placeholder="otomatis dari nama"
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Poliklinik</label>
              <input
                value={form.clinic}
                onChange={(e) => setForm({ ...form, clinic: e.target.value })}
                placeholder="Poliklinik Penyakit Dalam"
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Hari</label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className={inputClass}
              >
                {HARI.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Jam Mulai</label>
              <input
                type="time"
                value={form.start_time.slice(0, 5)}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Jam Selesai</label>
              <input
                type="time"
                value={form.end_time.slice(0, 5)}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                required
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Kuota</label>
              <input
                type="number"
                min={0}
                value={form.quota}
                onChange={(e) => setForm({ ...form, quota: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Status Praktik</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as StatusPraktik })}
                className={inputClass}
              >
                {STATUS_PRAKTIK.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              disabled={busy}
              className={`bg-cusblue text-white rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50 hover:bg-cusblue/90 hover:shadow-lg hover:shadow-cusblue/20 ${btnClass}`}
            >
              {busy ? "Menyimpan..." : "Simpan Jadwal"}
            </button>
            <button type="button" onClick={() => setForm(null)} className={`border border-gray-200 rounded-xl px-4 py-2.5 text-sm hover:bg-gray-50 ${btnClass}`}>
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100">
          <div>
            <h2 className="text-gray-900 font-bold">Jadwal Dokter</h2>
            <p className="text-gray-400 text-xs mt-0.5">{list.length} jadwal praktik</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterDay}
              onChange={(e) => {
                setFilterDay(e.target.value);
                setSelected([]);
              }}
              className={`${inputClass} w-auto`}
            >
              <option value="">Semua Hari</option>
              {HARI.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={filterDoctor}
              onChange={(e) => {
                setFilterDoctor(e.target.value);
                setSelected([]);
              }}
              className={`${inputClass} w-auto`}
            >
              <option value="">Semua Dokter</option>
              {doctors.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            {!form && (
              <button
                onClick={() => {
                  setForm(emptyForm);
                  setMessage("");
                }}
                className={`inline-flex items-center gap-1.5 bg-cusblue text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-cusblue/90 hover:shadow-lg hover:shadow-cusblue/20 ${btnClass}`}
              >
                <HiOutlinePlus className="h-4 w-4" /> Tambah Jadwal
              </button>
            )}
          </div>
        </div>
        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-cusblue/5 px-5 py-3 animate-slide-down">
            <span className="text-sm font-semibold text-gray-700">{selected.length} jadwal dipilih</span>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as StatusPraktik | "")}
              disabled={busy}
              aria-label="Pilih status praktik untuk jadwal terpilih"
              className={`${inputClass} w-auto py-1.5`}
            >
              <option value="">Pilih status...</option>
              {STATUS_PRAKTIK.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={bulkUpdateStatus}
              disabled={busy || !bulkStatus}
              className={`bg-cusblue text-white rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40 hover:bg-cusblue/90 ${btnClass}`}
            >
              Update Status
            </button>
            <button
              type="button"
              onClick={bulkDelete}
              disabled={busy}
              className={`border border-red-200 text-red-600 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40 hover:bg-red-50 ${btnClass}`}
            >
              Hapus Terpilih
            </button>
            <button
              type="button"
              onClick={() => {
                setSelected([]);
                setBulkStatus("");
              }}
              className="ml-auto text-xs font-semibold text-gray-500 hover:text-gray-800 transition-colors"
            >
              Batal pilih
            </button>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-gray-400 text-xs uppercase border-b border-gray-100 bg-gray-50/60">
              <tr>
                <th className="w-10 px-5 py-3">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleAllFiltered}
                    disabled={filtered.length === 0}
                    aria-label="Pilih semua jadwal"
                    className="h-4 w-4 accent-cusblue align-middle"
                  />
                </th>
                <th className="px-5 py-3 font-semibold">Hari</th>
                <th className="px-5 py-3 font-semibold">Dokter</th>
                <th className="px-5 py-3 font-semibold">Poliklinik</th>
                <th className="px-5 py-3 font-semibold">Jam</th>
                <th className="px-5 py-3 font-semibold">Kuota</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!ready && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-gray-400">
                    Memuat jadwal...
                  </td>
                </tr>
              )}
              {ready && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-gray-400">
                    Belum ada jadwal.
                  </td>
                </tr>
              )}
              {filtered.map((row) => {
                const status = STATUS_PRAKTIK.find((s) => s.value === row.status) ?? STATUS_PRAKTIK[0];
                const isSelected = selected.includes(row.id);
                return (
                <tr
                  key={row.id}
                  className={`transition-colors duration-150 hover:bg-gray-50/70 ${isSelected ? "bg-cusblue/5" : ""}`}
                >
                  <td className="px-5 py-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(row.id)}
                      aria-label={`Pilih jadwal ${row.doctor_name} ${row.day}`}
                      className="h-4 w-4 accent-cusblue"
                    />
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-cusblue/10 text-cusblue">
                      {row.day}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">{row.doctor_name}</p>
                    <p className="text-xs text-gray-400">{row.doctor_id}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-600">{row.clinic.replace("Poliklinik ", "")}</td>
                  <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                    {row.start_time.slice(0, 5)} - {row.end_time.slice(0, 5)}
                  </td>
                  <td className="px-5 py-4 text-gray-600">{row.quota}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${status.badge}`}>
                      {status.label}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1.5 justify-end">
                      <button
                        onClick={() => {
                          setForm({
                            id: row.id,
                            doctor_id: row.doctor_id,
                            doctor_name: row.doctor_name,
                            day: row.day,
                            start_time: row.start_time.slice(0, 5),
                            end_time: row.end_time.slice(0, 5),
                            clinic: row.clinic,
                            quota: row.quota,
                            status: row.status ?? (row.is_holiday ? "libur" : "aktif"),
                          });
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
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
