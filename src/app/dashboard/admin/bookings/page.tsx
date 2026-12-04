
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Booking = {
  _id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  preferredDate: string | Date;
  status: string;
  paymentStatus: string;
  finalAmount: number;
  createdAt: string;
};

const statuses = [
  "all",
  "requested",
  "accepted",
  "rejected",
  "in-progress",
  "completed",
  "cancelled",
];

export default function AdminBookingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please sign in again");
        return;
      }

      const query = filter === "all" ? "" : `?status=${filter}`;

      const response = await fetch(
        `${API_URL}/api/bookings/admin/all${query}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch bookings");
      }

      setBookings(data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to fetch bookings"
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    if (!isPending && session?.user) {
      const timer = setTimeout(() => {
        void fetchBookings();
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [isPending, session, fetchBookings]);

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status: string) => {
    return status.replace("-", " ");
  };

  const statusStyles: Record<string, string> = {
    requested: "bg-amber-50 text-amber-700 ring-amber-200",
    accepted: "bg-blue-50 text-blue-700 ring-blue-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
    "in-progress": "bg-purple-50 text-purple-700 ring-purple-200",
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    cancelled: "bg-gray-100 text-gray-600 ring-gray-200",
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-gray-50">
        <span className="loading loading-spinner loading-lg text-emerald-600" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="py-20 text-center text-gray-600">
        Please sign in to continue.
      </div>
    );
  }

  if ((session.user as { role?: string }).role !== "admin") {
    return (
      <div className="py-20 text-center text-gray-600">
        You are not authorized to access this page.
      </div>
    );
  }

  const paidCount = bookings.filter(
    (booking) => booking.paymentStatus === "paid"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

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
            All Bookings
          </h1>
          <p className="mt-2 text-gray-500">
            View and monitor all customer repair bookings.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Bookings
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                📋
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {bookings.length}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Bookings in current view
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Paid Bookings
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                💳
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-blue-600">
              {paidCount}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Successfully paid bookings
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Completed
              </p>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                ✓
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-emerald-600">
              {completedCount}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Completed repair bookings
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Booking Records
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Monitor customers, technicians, and payment information.
              </p>
            </div>

            <div className="w-full sm:w-64">
              <label
                htmlFor="booking-status"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Filter by status
              </label>
              <select
                id="booking-status"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status === "all"
                      ? "All Bookings"
                      : formatStatus(status).replace(
                          /^./,
                          (letter) => letter.toUpperCase()
                        )}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <span className="loading loading-spinner loading-lg text-emerald-600" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-3xl">
                📋
              </div>
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No bookings found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                There are no bookings for this status.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead>
                  <tr className="bg-gray-50 text-xs font-bold uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-4">Service</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Technician</th>
                    <th className="px-5 py-4">Booking Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Amount</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="transition hover:bg-emerald-50/30"
                    >
                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-900">
                          {booking.serviceTitle || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Booking #{booking._id.slice(-6)}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-800">
                          {booking.customerName || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {booking.customerEmail}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-800">
                          {booking.technicianName || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {booking.technicianEmail || "Not assigned"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-sm text-gray-600">
                        {booking.preferredDate
                          ? formatDate(booking.preferredDate)
                          : "N/A"}
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${
                            statusStyles[booking.status] ||
                            "bg-gray-100 text-gray-600 ring-gray-200"
                          }`}
                        >
                          {formatStatus(booking.status)}
                        </span>
                      </td>

                      <td className="px-5 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                            booking.paymentStatus === "paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {booking.paymentStatus || "unpaid"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 font-bold text-gray-900">
                        ৳
                        {Number(booking.finalAmount || 0).toLocaleString(
                          "en-BD"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && bookings.length > 0 && (
            <div className="border-t border-gray-100 px-6 py-4">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-800">
                  {bookings.length}
                </span>{" "}
                bookings
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
