
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Booking = {
  _id: string;
  serviceTitle: string;
  serviceImage?: string;
  technicianName?: string;
  technicianEmail?: string;
  phone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: string;
  finalAmount?: number;
  paymentStatus?: string;
  createdAt?: string;
};

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [cancelBookingId, setCancelBookingId] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/bookings/my-bookings`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load bookings.");
      }

      setBookings(
        Array.isArray(result)
          ? result
          : Array.isArray(result.bookings)
            ? result.bookings
            : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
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

    if (session.user.role !== "customer") {
      router.replace("/");
      return;
    }

    Promise.resolve().then(() => fetchBookings());
  }, [isPending, session, router, fetchBookings]);

  const cancelBooking = async (bookingId: string) => {
    try {
      setUpdatingId(bookingId);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to cancel booking.");
      }

      setCancelBookingId("");
      await fetchBookings();
      toast.success("Booking cancelled successfully.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId("");
    }
  };

  const payForBooking = async (bookingId: string) => {
    try {
      setUpdatingId(bookingId);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({ bookingId }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to start payment.");
      }

      if (!result.url) {
        throw new Error("Payment URL was not returned.");
      }

      toast.success("Redirecting to secure payment...");
      window.location.assign(result.url);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Payment could not be started.";

      setError(message);
      toast.error(message);
      setUpdatingId("");
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "accepted":
        return "bg-blue-100 text-blue-700";
      case "in-progress":
        return "bg-purple-100 text-purple-700";
      case "completed":
        return "bg-green-100 text-green-700";
      case "paid":
        return "bg-emerald-100 text-emerald-700";
      case "rejected":
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading your bookings...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="font-semibold text-emerald-600">CUSTOMER PANEL</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Bookings
          </h1>
          <p className="mt-2 text-gray-500">
            Track your repair requests and manage your payments.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              No bookings yet
            </h2>
            <p className="mt-2 text-gray-500">
              Browse our repair services to make your first booking.
            </p>
            <button
              onClick={() => router.push("/services")}
              className="mt-5 rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Browse Services
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const isPaid =
                booking.paymentStatus === "paid" ||
                booking.status === "paid";

              const canPay =
                booking.status === "completed" && !isPaid;

              return (
                <div
                  key={booking._id}
                  className="rounded-2xl bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {booking.serviceTitle || "Repair Service"}
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        Booking ID: {booking._id}
                      </p>
                    </div>

                    <span
                      className={`h-fit w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
                        isPaid ? "paid" : booking.status
                      )}`}
                    >
                      {isPaid ? "Paid" : booking.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                    <p>
                      <strong>Technician:</strong>{" "}
                      {booking.technicianName || booking.technicianEmail || "Not assigned"}
                    </p>
                    <p>
                      <strong>Preferred Date:</strong>{" "}
                      {booking.preferredDate}
                    </p>
                    <p>
                      <strong>Phone:</strong> {booking.phone}
                    </p>
                    <p>
                      <strong>Address:</strong> {booking.address}
                    </p>
                    <p className="sm:col-span-2">
                      <strong>Problem:</strong>{" "}
                      {booking.problemDescription}
                    </p>
                  </div>

                  {booking.finalAmount !== undefined && (
                    <p className="mt-4 text-lg font-bold text-gray-900">
                      Final Repair Cost: ${booking.finalAmount}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                    {booking.status === "requested" && (
                      <button
                        onClick={() => setCancelBookingId(booking._id)}
                        disabled={updatingId === booking._id}
                        className="rounded-lg border border-red-300 px-5 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel Booking
                      </button>
                    )}

                    {canPay && (
                      <button
                        onClick={() => payForBooking(booking._id)}
                        disabled={updatingId === booking._id}
                        className="rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {updatingId === booking._id
                          ? "Processing..."
                          : "Pay Now"}
                      </button>
                    )}

                    {isPaid && (
                      <p className="font-semibold text-green-700">
                        Payment completed successfully.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {cancelBookingId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-5">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-red-600">
              !
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Cancel Booking?
            </h2>

            <p className="mt-2 text-gray-600">
              Are you sure you want to cancel this booking? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setCancelBookingId("")}
                disabled={updatingId !== ""}
                className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                onClick={() => cancelBooking(cancelBookingId)}
                disabled={updatingId === cancelBookingId}
                className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {updatingId === cancelBookingId
                  ? "Cancelling..."
                  : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
