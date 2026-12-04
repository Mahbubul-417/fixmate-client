
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Service = {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: number;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
};

type Filter = "all" | "pending" | "approved" | "rejected";

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState<Filter>("pending");

  const fetchServices = useCallback(async () => {
    try {
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/services/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load services.");
      }

      setServices(
        Array.isArray(result)
          ? result
          : Array.isArray(result.services)
            ? result.services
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

    if (session.user.role !== "admin") {
      router.replace("/");
      return;
    }

    Promise.resolve().then(() => fetchServices());
  }, [isPending, session, router, fetchServices]);

  const updateApproval = async (
    serviceId: string,
    approvalStatus: "approved" | "rejected"
  ) => {
    try {
      setUpdatingId(serviceId);
      setError("");
      setSuccess("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/services/admin/${serviceId}/approval`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({ approvalStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update approval.");
      }

      const message =
        approvalStatus === "approved"
          ? "Service approved successfully."
          : "Service rejected successfully.";

      setSuccess(message);
      toast.success(message);

      await fetchServices();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId("");
    }
  };

  const pendingCount = services.filter(
    (service) => service.approvalStatus === "pending"
  ).length;

  const approvedCount = services.filter(
    (service) => service.approvalStatus === "approved"
  ).length;

  const rejectedCount = services.filter(
    (service) => service.approvalStatus === "rejected"
  ).length;

  const filteredServices =
    filter === "all"
      ? services
      : services.filter((service) => service.approvalStatus === filter);

  const statusStyles = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="mt-4 font-medium text-gray-600">
            Loading services...
          </p>
        </div>
      </main>
    );
  }

  const summaryCards = [
    {
      title: "Pending",
      count: pendingCount,
      icon: "⏳",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Approved",
      count: approvedCount,
      icon: "✓",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Rejected",
      count: rejectedCount,
      icon: "✕",
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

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
            Service Approval
          </h1>
          <p className="mt-2 text-gray-500">
            Review technician submissions and manage service approvals.
          </p>
        </div>

        <div className="mb-8 grid gap-5 sm:grid-cols-3">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.title} Services
                </p>
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold ${card.bg} ${card.color}`}
                >
                  {card.icon}
                </span>
              </div>
              <p className={`mt-4 text-3xl font-bold ${card.color}`}>
                {card.count}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {card.title === "Pending"
                  ? "Waiting for your review"
                  : card.title === "Approved"
                    ? "Approved technician services"
                    : "Rejected submissions"}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Submitted Services
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review service details and update approval status.
              </p>
            </div>

            <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {filteredServices.length} services
            </span>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-gray-100 px-6 py-4">
            {(
              ["pending", "all", "approved", "rejected"] as Filter[]
            ).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                  filter === item
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                {item === "all" ? "All Services" : item}
              </button>
            ))}
          </div>

          {filteredServices.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-3xl">
                {filter === "pending" ? "✓" : "🔧"}
              </div>
              <h3 className="mt-4 font-bold text-gray-800">
                {filter === "pending"
                  ? "No pending services"
                  : "No services found"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {filter === "pending"
                  ? "All service submissions have been reviewed."
                  : "There are no services in this category."}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
              {filteredServices.map((service) => (
                <div
                  key={service._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="h-52 w-full object-cover"
                    />
                    <span
                      className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${
                        statusStyles[service.approvalStatus]
                      }`}
                    >
                      {service.approvalStatus}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="mb-3">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        {service.category}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900">
                      {service.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {service.description}
                    </p>

                    <div className="mt-5 rounded-xl bg-gray-50 p-4">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                        Technician Information
                      </p>
                      <p className="font-semibold text-gray-800">
                        {service.technicianName || "Not provided"}
                      </p>
                      <p className="mt-1 break-all text-sm text-gray-500">
                        {service.technicianEmail}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-gray-100 p-3">
                        <p className="text-xs text-gray-400">Base Price</p>
                        <p className="mt-1 font-bold text-emerald-700">
                          ${service.basePrice}
                        </p>
                      </div>

                      <div className="rounded-xl border border-gray-100 p-3">
                        <p className="text-xs text-gray-400">Duration</p>
                        <p className="mt-1 font-bold text-gray-800">
                          {service.estimatedDuration} hours
                        </p>
                      </div>

                      <div className="rounded-xl border border-gray-100 p-3">
                        <p className="text-xs text-gray-400">Service Mode</p>
                        <p className="mt-1 font-semibold capitalize text-gray-800">
                          {service.serviceMode}
                        </p>
                      </div>

                      <div className="rounded-xl border border-gray-100 p-3">
                        <p className="text-xs text-gray-400">Service Area</p>
                        <p className="mt-1 font-semibold text-gray-800">
                          {service.serviceArea}
                        </p>
                      </div>
                    </div>

                    {service.approvalStatus === "pending" && (
                      <div className="mt-6 flex gap-3">
                        <button
                          onClick={() =>
                            updateApproval(service._id, "approved")
                          }
                          disabled={updatingId === service._id}
                          className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === service._id
                            ? "Updating..."
                            : "✓ Approve"}
                        </button>

                        <button
                          onClick={() =>
                            updateApproval(service._id, "rejected")
                          }
                          disabled={updatingId === service._id}
                          className="flex-1 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === service._id
                            ? "Updating..."
                            : "✕ Reject"}
                        </button>
                      </div>
                    )}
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
