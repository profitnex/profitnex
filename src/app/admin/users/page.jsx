"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, UserCheck, UserX, MessageSquare, FileClock } from "lucide-react";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import TransactionsPagination from "@/components/transactions/TransactionsPagination";

async function fetchUsers({ queryKey }) {
  const [, params] = queryKey;
  const query = new URLSearchParams(params);
  const res = await fetch(`/api/users?${query.toString()}`);
  if (!res.ok) {
    throw new Error("Failed to load users");
  }
  return res.json();
}

async function updateUserRole({ id, role }) {
  const res = await fetch(`/api/users/${id}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to update role.");
  }
  return res.json();
}

async function updateUserStatus({ id, status }) {
  const res = await fetch(`/api/users/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to update status.");
  }
  return res.json();
}

async function bulkUpdateRoles({ ids, role }) {
  const res = await fetch(`/api/users/bulk`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids, role }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to update roles.");
  }
  return res.json();
}

async function createUser({ name, email, password, role }) {
  const res = await fetch(`/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to create user.");
  }
  return res.json();
}

async function updateUserBalance({ id, balance, note }) {
  const res = await fetch(`/api/users/${id}/balance`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ balance, note }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to update balance.");
  }
  return res.json();
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [bulkRole, setBulkRole] = useState("user");

  const params = useMemo(() => {
    const output = { page: String(page), limit: "20" };
    if (search) output.q = search;
    return output;
  }, [search, page]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["users", params],
    queryFn: fetchUsers,
    placeholderData: (previous) => previous,
  });

  const updateRoleMutation = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: updateUserStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const bulkMutation = useMutation({
    mutationFn: bulkUpdateRoles,
    onSuccess: () => {
      setSelected([]);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const balanceMutation = useMutation({
    mutationFn: updateUserBalance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
    },
  });

  const handleCreateUser = async () => {
    const result = await Swal.fire({
      title: "Create User",
      html: `
        <input id="swal-name" class="swal2-input" placeholder="Full name (optional)">
        <input id="swal-email" class="swal2-input" type="email" placeholder="Email">
        <input id="swal-password" class="swal2-input" type="password" placeholder="Temporary password">
        <select id="swal-role" class="swal2-select">
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Create",
      preConfirm: () => {
        const popup = Swal.getPopup();
        const name = popup.querySelector("#swal-name")?.value?.trim() || "";
        const email = popup.querySelector("#swal-email")?.value?.trim();
        const password = popup.querySelector("#swal-password")?.value || "";
        const role = popup.querySelector("#swal-role")?.value || "user";

        if (!email || !password) {
          Swal.showValidationMessage("Email and password are required.");
          return null;
        }
        if (password.length < 8) {
          Swal.showValidationMessage("Password must be at least 8 characters.");
          return null;
        }
        return { name, email, password, role };
      },
    });

    if (!result.isConfirmed || !result.value) {
      return;
    }

    try {
      await createMutation.mutateAsync(result.value);
      await Swal.fire({
        title: "User created",
        text: `${result.value.email} added as ${result.value.role}.`,
        icon: "success",
        confirmButtonText: "Done",
      });
    } catch (err) {
      await Swal.fire({
        title: "Creation failed",
        text: err?.message || "Unable to create user.",
        icon: "error",
        confirmButtonText: "Ok",
      });
    }
  };

  const currentUser = data?.currentUser || {};

  const handleEditBalance = async (user) => {
    if (currentUser.role !== "admin") return;

    const result = await Swal.fire({
      title: "Edit Balance",
      html: `
        <input id="swal-balance" class="swal2-input" type="number" min="0" step="0.01" placeholder="Available balance" value="${Number(user.balance || 0)}">
        <input id="swal-note" class="swal2-input" placeholder="Optional note">
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Save",
      preConfirm: () => {
        const popup = Swal.getPopup();
        const balance = Number(popup.querySelector("#swal-balance")?.value || 0);
        const note = popup.querySelector("#swal-note")?.value?.trim() || "";

        if (!Number.isFinite(balance) || balance < 0) {
          Swal.showValidationMessage("Enter a valid balance.");
          return null;
        }

        return { balance, note };
      },
    });

    if (!result.isConfirmed || !result.value) {
      return;
    }

    try {
      await balanceMutation.mutateAsync({ id: user.id, ...result.value });
      await Swal.fire({
        title: "Balance updated",
        text: `${user.name || user.email} balance is now ${result.value.balance}.`,
        icon: "success",
        confirmButtonText: "Done",
      });
    } catch (err) {
      await Swal.fire({
        title: "Update failed",
        text: err?.message || "Unable to update balance.",
        icon: "error",
        confirmButtonText: "Ok",
      });
    }
  };

  const stats = data?.stats || { active: 0, blocked: 0, pending: 0 };
  const items = data?.items || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Reserve", href: "/admin/reserve", icon: FileClock },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const toggleSelect = (id) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const toggleAll = () => {
    if (selected.length === items.length) {
      setSelected([]);
    } else {
      setSelected(items.map((user) => user.id));
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="User Management"
      subtitle="Admin"
      user={{ name: currentUser.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Invite User", href: "/admin/users", variant: "primary" },
        { label: "Export", href: "/admin/users" },
        { label: "Audit Log", href: "/admin/users/audit" },
      ]}
    >
      <div className="grid grid-cols-1 gap-4 fade-up md:grid-cols-3">
        {[
          { label: "Active", value: stats.active },
          { label: "Blocked", value: stats.blocked },
          { label: "Pending", value: stats.pending },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
            <p className="text-xs text-gray-400">{item.label} Users</p>
            <p className="text-2xl font-black text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-bold text-lg">All Users</h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCreateUser}
              className="px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-sm"
            >
              Create User
            </button>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="px-4 py-2 rounded-full border border-slate-200 text-sm"
              placeholder="Search name or email"
            />
            <select
              value={bulkRole}
              onChange={(event) => setBulkRole(event.target.value)}
              className="text-xs font-semibold border border-slate-200 rounded-full px-3 py-2"
            >
              <option value="user">User</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
            <button
              onClick={() => bulkMutation.mutate({ ids: selected, role: bulkRole })}
              disabled={!selected.length}
              className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold disabled:opacity-50"
            >
              Bulk Update
            </button>
          </div>
        </div>

        {isError ? (
          <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {error?.message || "Unable to load users."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={toggleAll}
              className="text-xs text-slate-500 underline"
            >
              {items.length > 0 && selected.length === items.length ? "Clear selection" : "Select all"}
            </button>
            {items.map((user) => {
              const isSelf = user.id === currentUser.id;
              const isBlocked = user.status === "blocked";
              return (
                <div key={user.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl premium-card">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(user.id)}
                      onChange={() => toggleSelect(user.id)}
                      className="h-4 w-4"
                    />
                    <div>
                      <p className="font-semibold text-slate-900">{user.name || "Unnamed"}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                      <p className="text-xs text-slate-500">User ID: {user.publicUserId || "Not set"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleEditBalance(user)}
                      disabled={currentUser.role !== "admin"}
                      className="text-xs font-semibold px-3 py-2 rounded-full border border-blue-200 text-blue-600 disabled:opacity-50"
                    >
                      Balance: {Number(user.balance || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}
                    </button>
                    <span className={`text-xs font-semibold ${user.status === "active" ? "text-green-600" : "text-red-500"}`}>
                      {user.status}
                    </span>
                    <button
                      onClick={() => updateStatusMutation.mutate({ id: user.id, status: isBlocked ? "active" : "blocked" })}
                      disabled={isSelf || user.role === "admin"}
                      className={`text-xs font-semibold px-3 py-2 rounded-full border ${isBlocked ? "border-emerald-200 text-emerald-600" : "border-rose-200 text-rose-600"}`}
                    >
                      {isBlocked ? (
                        <span className="inline-flex items-center gap-1"><UserCheck size={14} /> Unblock</span>
                      ) : (
                        <span className="inline-flex items-center gap-1"><UserX size={14} /> Block</span>
                      )}
                    </button>
                    <select
                      value={user.role}
                      disabled={isSelf}
                      onChange={(event) =>
                        updateRoleMutation.mutate({ id: user.id, role: event.target.value })
                      }
                      className="text-xs font-semibold border border-slate-200 rounded-full px-3 py-2"
                    >
                      <option value="user">User</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              );
            })}
            {!items.length ? (
              <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
                <p className="text-lg font-semibold text-slate-700">No users found</p>
                <p className="text-sm mt-2">Try adjusting your search.</p>
              </div>
            ) : null}
          </div>
        )}

        <TransactionsPagination
          page={meta.page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      </div>
    </DashboardLayout>
  );
}
