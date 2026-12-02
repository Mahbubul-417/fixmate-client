
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

interface Booking {
    _id: string;
    serviceTitle: string;
    serviceImage: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    preferredDate: string;
    problemDescription: string;
    basePrice: number;
    finalAmount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function TechnicianDashboard() {
    const { data: session, isPending } = authClient.useSession();

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState("");
    const [amounts, setAmounts] = useState<Record<string, string>>({});

    const fetchBookings = useCallback(async () => {
        try {
            setError("");

            const { data, error: tokenError } = await authClient.token();

            if (tokenError || !data?.token) {
                window.location.href = "/sign-in";
                return;
            }

            const response = await fetch(
                `${API_URL}/api/bookings/technician/requests`,
                {
                    headers: {
                        Authorization: `Bearer ${data.token}`,
                    },
                    cache: "no-store",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to load repair requests.");
            }

            setBookings(result);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isPending) return;

        if (session?.user) {
            if (session.user.role !== "technician") {
                window.location.href = "/";
                return;
            }

            Promise.resolve().then(() => {
                fetchBookings();
            });
        } else {
            window.location.href = "/sign-in";
        }
    }, [isPending, session, fetchBookings]);

    const updateBooking = async (
        bookingId: string,
        status: string
    ) => {
        setUpdatingId(bookingId);
        setError("");

        try {
            const { data, error: tokenError } = await authClient.token();

            if (tokenError || !data?.token) {
                throw new Error("Authentication required. Please sign in again.");
            }

            const body: { status: string; finalAmount?: number } = { status };

            if (status === "completed") {
                const amount = Number(amounts[bookingId]);

                if (!Number.isFinite(amount) || amount <= 0) {
                    throw new Error("Enter a valid final repair amount.");
                }

                body.finalAmount = amount;
            }

            const response = await fetch(
                `${API_URL}/api/bookings/${bookingId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${data.token}`,
                    },
                    body: JSON.stringify(body),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Could not update booking.");
            }

            await fetchBookings();

            const messages: Record<string, string> = {
                accepted: "Repair request accepted successfully.",
                rejected: "Repair request rejected.",
                "in-progress": "Repair started successfully.",
                completed: "Repair marked as completed successfully.",
            };

            toast.success(messages[status] || "Booking updated successfully.");
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Something went wrong.";

            setError(message);
            toast.error(message);
        } finally {
            setUpdatingId("");
        }
    };

    if (isPending || loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
                Loading technician dashboard...
            </div>
        );
    }

    if (!session?.user || session.user.role !== "technician") {
        return null;
    }

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-BD", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    return (
        <main className="min-h-screen bg-gray-50 px-5 py-12">
            <div className="mx-auto max-w-7xl">
                <div className="mb-10">
                    <p className="font-semibold text-emerald-600">
                        TECHNICIAN PANEL
                    </p>
                    <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
                        Welcome, {session.user.name}
                    </h1>
                    <p className="mt-2 text-gray-500">
                        Manage your repair requests and update job progress.
                    </p>
                </div>

                <div className="mb-8 grid gap-5 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <p className="text-sm text-gray-500">Total Requests</p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">
                            {bookings.length}
                        </p>
                    </div>

                    <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <p className="text-sm text-gray-500">Pending Requests</p>
                        <p className="mt-2 text-3xl font-bold text-amber-600">
                            {bookings.filter((b) => b.status === "requested").length}
                        </p>
                    </div>

                    <div className="rounded-2xl bg-white p-6 shadow-sm">
                        <p className="text-sm text-gray-500">Completed Jobs</p>
                        <p className="mt-2 text-3xl font-bold text-emerald-600">
                            {bookings.filter((b) => b.status === "completed").length}
                        </p>
                    </div>
                </div>

                <div>
                    <h2 className="mb-5 text-2xl font-bold text-gray-900">
                        Repair Requests
                    </h2>

                    {error && (
                        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {bookings.length === 0 ? (
                        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900">
                                No Repair Requests Yet
                            </h3>
                            <p className="mt-2 text-gray-500">
                                New customer requests will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-2">
                            {bookings.map((booking) => (
                                <div
                                    key={booking._id}
                                    className="overflow-hidden rounded-2xl bg-white shadow-sm"
                                >
                                    <img
                                        src={booking.serviceImage}
                                        alt={booking.serviceTitle}
                                        className="h-48 w-full object-cover"
                                    />

                                    <div className="p-6">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <h3 className="text-xl font-bold text-gray-900">
                                                {booking.serviceTitle}
                                            </h3>

                                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                                                {booking.status.replace("-", " ")}
                                            </span>
                                        </div>

                                        <div className="mt-5 space-y-3 text-sm">
                                            <p><strong>Customer:</strong> {booking.customerName}</p>
                                            <p><strong>Email:</strong> {booking.customerEmail}</p>
                                            <p><strong>Phone:</strong> {booking.customerPhone}</p>
                                            <p><strong>Address:</strong> {booking.address}</p>
                                            <p><strong>Preferred Date:</strong> {formatDate(booking.preferredDate)}</p>
                                            <p><strong>Starting Price:</strong> ${booking.basePrice}</p>
                                            <p className="leading-6">
                                                <strong>Problem:</strong> {booking.problemDescription}
                                            </p>
                                        </div>

                                        <div className="mt-6 border-t border-gray-100 pt-5">
                                            {booking.status === "requested" && (
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => updateBooking(booking._id, "accepted")}
                                                        disabled={updatingId === booking._id}
                                                        className="flex-1 rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                                    >
                                                        Accept
                                                    </button>
                                                    <button
                                                        onClick={() => updateBooking(booking._id, "rejected")}
                                                        disabled={updatingId === booking._id}
                                                        className="flex-1 rounded-lg bg-red-50 px-4 py-3 font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}

                                            {booking.status === "accepted" && (
                                                <button
                                                    onClick={() => updateBooking(booking._id, "in-progress")}
                                                    disabled={updatingId === booking._id}
                                                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                                >
                                                    Start Repair
                                                </button>
                                            )}

                                            {booking.status === "in-progress" && (
                                                <div className="space-y-3">
                                                    <label className="block text-sm font-semibold text-gray-700">
                                                        Final Repair Amount ($)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={amounts[booking._id] || ""}
                                                        onChange={(e) =>
                                                            setAmounts((current) => ({
                                                                ...current,
                                                                [booking._id]: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Enter final amount"
                                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600"
                                                    />
                                                    <button
                                                        onClick={() => updateBooking(booking._id, "completed")}
                                                        disabled={updatingId === booking._id}
                                                        className="w-full rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                                    >
                                                        Complete Repair
                                                    </button>
                                                </div>
                                            )}

                                            {booking.status === "completed" && (
                                                <p className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
                                                    Repair completed. Payment status: {booking.paymentStatus}
                                                </p>
                                            )}

                                            {booking.status === "rejected" && (
                                                <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
                                                    This request was rejected.
                                                </p>
                                            )}

                                            {booking.status === "cancelled" && (
                                                <p className="rounded-lg bg-gray-100 p-3 text-sm font-semibold text-gray-600">
                                                    This request was cancelled.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
