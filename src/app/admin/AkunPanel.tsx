"use client";

import { useEffect, useState } from "react";
import { supabase, Staff } from "../../lib/supabase";

export default function AkunPanel({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<Staff[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"petugas" | "admin">("petugas");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.rpc("admin_list_users");
    if (error) setMessage(error.message);
    else setUsers((data as Staff[]) ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => {
    setBusy(true);
    setMessage("");
    const { error } = await fn();
    setBusy(false);
    if (error) setMessage(error.message);
    else {
      setMessage(ok);
      await load();
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await run(
      () =>
        supabase.rpc("admin_create_user", {
          p_username: username,
          p_password: password,
          p_role: role,
        }),
      `Akun ${username} dibuat.`
    );
    setUsername("");
    setPassword("");
    setRole("petugas");
  };

  const resetPassword = (user: Staff) => {
    const baru = window.prompt(`Password baru untuk ${user.username} (min. 6 karakter):`);
    if (!baru) return;
    run(() => supabase.rpc("admin_reset_password", { p_user_id: user.id, p_password: baru }), "Password direset.");
  };

  const changeRole = (user: Staff, nextRole: string) =>
    run(
      () => supabase.from("profiles").update({ role: nextRole }).eq("id", user.id),
      `Role ${user.username} diubah.`
    );

  const deleteUser = (user: Staff) => {
    if (!window.confirm(`Hapus akun ${user.username}?`)) return;
    run(() => supabase.rpc("admin_delete_user", { p_user_id: user.id }), `Akun ${user.username} dihapus.`);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={createUser} className="bg-white rounded-3xl p-6 space-y-3 animate-slide-down">
        <h2 className="text-gray-900 font-bold">Tambah Akun Staff</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            required
            className="border rounded-xl px-3 py-2 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cusblue/25 focus:border-cusblue/50"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 6)"
            type="text"
            required
            className="border rounded-xl px-3 py-2 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cusblue/25 focus:border-cusblue/50"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as "petugas" | "admin")}
            className="border rounded-xl px-3 py-2 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cusblue/25 focus:border-cusblue/50"
          >
            <option value="petugas">Petugas (CRUD artikel)</option>
            <option value="admin">Admin (kelola akun)</option>
          </select>
          <button
            disabled={busy}
            className="bg-cusblue text-white rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-50 hover:bg-cusblue/90 hover:shadow-lg hover:shadow-cusblue/20 transition-all duration-200 active:scale-95 disabled:active:scale-100"
          >
            Tambah Akun
          </button>
        </div>
      </form>

      {message && (
        <p key={message} className="text-sm text-gray-600 px-2 animate-fade-in">
          {message}
        </p>
      )}

      <div className="bg-white rounded-3xl overflow-x-auto animate-slide-up">
        <table className="w-full text-sm text-left">
          <thead className="text-gray-500 border-b">
            <tr>
              <th className="p-4">Username</th>
              <th className="p-4">Role</th>
              <th className="p-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b last:border-0 transition-colors duration-150 hover:bg-gray-50/60">
                <td className="p-4 font-semibold text-gray-800">{user.username}</td>
                <td className="p-4">
                  <select
                    value={user.role}
                    onChange={(e) => changeRole(user, e.target.value)}
                    disabled={busy}
                    className="border rounded-lg px-2 py-1"
                  >
                    <option value="petugas">Petugas</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="p-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => resetPassword(user)}
                    disabled={busy}
                    className="border rounded-lg px-3 py-1 hover:bg-gray-50 transition-all duration-200 active:scale-95"
                  >
                    Reset Password
                  </button>
                  {user.id !== currentUserId && (
                    <button
                      onClick={() => deleteUser(user)}
                      disabled={busy}
                      className="border border-red-200 text-red-600 rounded-lg px-3 py-1 hover:bg-red-50 transition-all duration-200 active:scale-95"
                    >
                      Hapus
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
