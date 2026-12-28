"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuthStore } from "../../../store/useAuthStore";
import { blockAdminUser, getAdminUsers, unblockAdminUser } from "../../../services/adminService";
import { RevealOnScroll } from "../../../components/common/MotionPrimitives";
import Feedback from "../_components/Feedback";

export default function UsersPanel() {
  // Shared feedback
  const [busyId, setBusyId] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  const userId = useAuthStore((s) => s.user?.id);
  // Users state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [usersLoading, setUsersLoading] = useState(false);

  const loadUsers = useCallback(async (signal) => {
    setUsersLoading(true);
    setBannerError("");
    try {
      const data = await getAdminUsers({
        search: userSearch.trim() || undefined,
        status: userStatusFilter === "all" ? undefined : userStatusFilter,
      }, signal);
      if (!signal.aborted) setUsers(data);
    } catch (err) {
      if (!signal.aborted) setBannerError(err?.message || "Failed to load users.");
    } finally {
      if (!signal.aborted) setUsersLoading(false);
    }
  }, [userSearch, userStatusFilter]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadUsers(controller.signal);
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadUsers]);

  const userStats = useMemo(() => {
    const total = users.length;
    const blocked = users.filter((u) => u.isBlocked).length;
    const active = total - blocked;
    return { total, active, blocked };
  }, [users]);

  const handleToggleBlock = async (targetUser) => {
    setBusyId(targetUser.id);
    setBannerError("");
    setBannerSuccess("");
    try {
      const updated = targetUser.isBlocked
        ? await unblockAdminUser(targetUser.id)
        : await blockAdminUser(targetUser.id);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? updated : u)),
      );
      setBannerSuccess(
        updated.isBlocked
          ? `${updated.name} has been blocked.`
          : `${updated.name} has been unblocked.`,
      );
    } catch (err) {
      setBannerError(err?.message || "Could not update user status.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <>
      <section className="section pt-2">
        <Feedback bannerError={bannerError} bannerSuccess={bannerSuccess} />
        <RevealOnScroll y={14}>
          <div className="mb-7 grid grid-cols-3 gap-3">
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">TOTAL ACCOUNTS</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal">
                {userStats.total}
              </strong>
            </div>
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">ACTIVE</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#285437]">
                {userStats.active}
              </strong>
            </div>
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">BLOCKED</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#a0544c]">
                {userStats.blocked}
              </strong>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <label className="flex h-10 items-center gap-2 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]">
              <Search size={14} className="text-[#858177]" />
              <input
                placeholder="Search name or email"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-56 bg-transparent outline-none"
              />
            </label>
            <select
              aria-label="Filter users by status"
              value={userStatusFilter}
              onChange={(e) => setUserStatusFilter(e.target.value)}
              className="h-10 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]"
            >
              <option value="all">All accounts</option>
              <option value="active">Active only</option>
              <option value="blocked">Blocked only</option>
            </select>
          </div>

          {usersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse bg-[#efede7]"
                />
              ))}
            </div>
          ) : users.length ? (
            <div className="overflow-x-auto border-t border-[#dedbd3]">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#dedbd3] text-[9px] tracking-[.14em] text-[#858177] uppercase">
                    <th className="py-3 pr-4 font-semibold">User</th>
                    <th className="py-3 pr-4 font-semibold">Phone</th>
                    <th className="py-3 pr-4 font-semibold">Role</th>
                    <th className="py-3 pr-4 font-semibold">Joined</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 text-right font-semibold">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u.id === userId;
                    return (
                      <tr
                        key={u.id}
                        className="border-b border-[#e4e1d8] text-[12px]"
                      >
                        <td className="py-3.5 pr-4">
                          <strong className="block font-medium text-[#252521]">
                            {u.name}
                          </strong>
                          <span className="text-[11px] text-[#77736b]">
                            {u.email}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                          {u.phone || "—"}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="bg-[#efede7] px-2 py-1 text-[9px] tracking-[.1em] uppercase">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                          {u.createdAt
                            ? new Date(u.createdAt).toLocaleDateString(
                                "en-IN",
                              )
                            : "—"}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] tracking-[.08em] uppercase ${
                              u.isBlocked
                                ? "bg-[#ede5e3] text-[#8f443d]"
                                : "bg-[#e3ece5] text-[#285437]"
                            }`}
                          >
                            {u.isBlocked ? (
                              <>
                                <ShieldAlert size={11} /> Blocked
                              </>
                            ) : (
                              <>
                                <ShieldCheck size={11} /> Active
                              </>
                            )}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            disabled={isSelf || busyId === u.id}
                            onClick={() => handleToggleBlock(u)}
                            className={`inline-flex h-8 items-center gap-1.5 px-3 text-[10px] tracking-[.08em] uppercase disabled:cursor-not-allowed disabled:opacity-45 ${
                              u.isBlocked
                                ? "border border-[#285437] text-[#285437] hover:bg-[#e3ece5]"
                                : "border border-[#a0544c] text-[#a0544c] hover:bg-[#f7ecea]"
                            }`}
                          >
                            {isSelf
                              ? "Current admin"
                              : busyId === u.id
                                ? "Updating…"
                                : u.isBlocked
                                  ? "Unblock"
                                  : "Block"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border border-[#dedbd3] px-6 py-12 text-center">
              <p className="font-[var(--serif)] text-2xl">
                No matching users
              </p>
            </div>
          )}
        </RevealOnScroll>
      </section>
    </>
  );
}
