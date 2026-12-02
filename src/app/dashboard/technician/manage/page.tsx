"use client";

import { useCallback, useEffect, useState } from "react";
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
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
};

export default function ManageServicesPage() {
  const { data: session, isPending } = authClient.useSession();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const fetchServices = useCallback(async () => {
    try {
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/services/my-services`,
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
      window.location.assign("/sign-in");
      return;
    }

    if (session.user.role !== "technician") {
      window.location.assign("/");
      return;
    }

    Promise.resolve().then(() => fetchServices());
  }, [isPending, session, fetchServices]);

  const handleAvailability = async (service: Service) => {
    try {
      setUpdatingId(service._id);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/services/${service._id}/availability`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({
            isAvailable: !service.isAvailable,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update availability.");
      }

      await fetchServices();

      toast.success(
        service.isAvailable
          ? "Service disabled successfully."
          : "Service enabled successfully."
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (serviceId: string) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    try {
      setUpdatingId(serviceId);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/services/${serviceId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete service.");
      }

      await fetchServices();

      toast.success("Service deleted successfully.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId("");
    }
  };

  const statusStyle = (status: Service["approvalStatus"]) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Loading your services...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-emerald-600">
              TECHNICIAN PANEL
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Manage My Services
            </h1>
            <p className="mt-2 text-gray-500">
              View and manage your submitted repair services.
            </p>
          </div>

          <Link
            href="/dashboard/technician/services/new"
            className="rounded-lg bg-emerald-600 px-5 py-3 text-center font-semibold text-white hover:bg-emerald-700"
          >
            + Add New Service
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {services.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              No services yet
            </h2>
            <p className="mt-2 text-gray-500">
              You have not submitted any services.
            </p>
            <Link
              href="/dashboard/technician/services/new"
              className="mt-5 inline-block rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Create Your First Service
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {services.map((service) => (
              <div
                key={service._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-48 w-full object-cover"
                />

                <div className="p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
                      {service.category}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${statusStyle(
                        service.approvalStatus
                      )}`}
                    >
                      {service.approvalStatus}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-gray-900">
                    {service.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                    {service.description}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Starting Price:</strong> ${service.basePrice}
                    </p>
                    <p>
                      <strong>Duration:</strong> {service.estimatedDuration} hours
                    </p>
                    <p>
                      <strong>Service Mode:</strong> {service.serviceMode}
                    </p>
                    <p>
                      <strong>Service Area:</strong> {service.serviceArea}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <span
                      className={`text-sm font-semibold ${
                        service.isAvailable
                          ? "text-green-700"
                          : "text-gray-500"
                      }`}
                    >
                      {service.isAvailable ? "Available" : "Unavailable"}
                    </span>

                    <button
                      onClick={() => handleAvailability(service)}
                      disabled={
                        updatingId === service._id ||
                        service.approvalStatus !== "approved"
                      }
                      className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {updatingId === service._id
                        ? "Updating..."
                        : service.isAvailable
                          ? "Disable"
                          : "Enable"}
                    </button>
                  </div>

                  <button
                    onClick={() => handleDelete(service._id)}
                    disabled={updatingId === service._id}
                    className="mt-4 w-full rounded-lg border border-red-200 px-4 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete Service
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}