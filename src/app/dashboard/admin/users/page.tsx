"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type User = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "customer" | "technician" | "admin";
  createdAt: string;
};

type UserRole = User["role"];

export default function AdminUsersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<
    Record<string, UserRole>
  >({});

  const fetchUsers = useCallback(async () => {
    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/admin/users`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load users.");
      }

      setUsers(result);
      setSelectedRoles(
        Object.fromEntries(
          result.map((user: User) => [user._id, user.role])
        )
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/sign-in");
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/");
      return;
    }

    Promise.resolve().then(() => fetchUsers());
  }, [isPending, session, router, fetchUsers]);

  const updateRole = async (userId: string) => {
    const role = selectedRoles[userId];

    try {
      setUpdatingId(userId);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update role.");
      }

      toast.success("User role updated successfully.");
      await fetchUsers();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setUpdatingId("");
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 font-medium text-gray-600">
            Loading users...
          </p>
        </div>
      </main>
    );
  }

  const customers = users.filter(
    (user) => user.role === "customer"
  ).length;

  const technicians = users.filter(
    (user) => user.role === "technician"
  ).length;

  const admins = users.filter(
    (user) => user.role === "admin"
  ).length;

  const roleStyles: Record<UserRole, string> = {
    customer: "bg-blue-50 text-blue-700 ring-blue-200",
    technician: "bg-amber-50 text-amber-700 ring-amber-200",
    admin: "bg-purple-50 text-purple-700 ring-purple-200",
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="mb-7 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
        >
          <span>←</span>
          Back to Admin Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-bold tracking-wider text-emerald-600">
            ADMIN PANEL
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            Manage Users
          </h1>
          <p className="mt-2 text-gray-500">
            View registered users and manage their account roles.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Users
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                👥
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {users.length}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Registered accounts
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Customers
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                👤
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-blue-600">
              {customers}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Customer accounts
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Technicians
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl">
                🛠️
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-amber-600">
              {technicians}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Technician accounts
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Administrators
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-xl">
                🛡️
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-purple-600">
              {admins}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Admin accounts
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Registered Users
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage account information and permissions.
              </p>
            </div>

            <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {users.length} users found
            </span>
          </div>

          {users.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-3xl">
                👥
              </div>
              <h3 className="mt-4 font-bold text-gray-800">
                No users found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Registered users will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Email Address</th>
                    <th className="px-6 py-4">Current Role</th>
                    <th className="px-6 py-4">Joined Date</th>
                    <th className="px-6 py-4">Manage Role</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => {
                    const isCurrentUser =
                      String(user._id) === String(session?.user.id);

                    return (
                      <tr
                        key={user._id}
                        className="transition hover:bg-emerald-50/30"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={user.name}
                                className="h-11 w-11 rounded-full border border-gray-100 object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
                                {user.name?.charAt(0).toUpperCase() || "U"}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name}
                              </p>
                              {isCurrentUser && (
                                <span className="mt-0.5 inline-block text-xs font-semibold text-emerald-600">
                                  Your account
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-600">
                          {user.email}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${roleStyles[user.role]}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-gray-600">
                          {new Date(user.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </td>

                        <td className="px-6 py-5">
                          {isCurrentUser ? (
                            <span className="inline-flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-400">
                              <span>🔒</span>
                              Own role locked
                            </span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <select
                                value={
                                  selectedRoles[user._id] || user.role
                                }
                                onChange={(e) =>
                                  setSelectedRoles((previous) => ({
                                    ...previous,
                                    [user._id]: e.target.value as UserRole,
                                  }))
                                }
                                className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                              >
                                <option value="customer">Customer</option>
                                <option value="technician">Technician</option>
                                <option value="admin">Admin</option>
                              </select>

                              <button
                                onClick={() => updateRole(user._id)}
                                disabled={
                                  updatingId === user._id ||
                                  selectedRoles[user._id] === user.role
                                }
                                className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {updatingId === user._id
                                  ? "Saving..."
                                  : "Save"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}