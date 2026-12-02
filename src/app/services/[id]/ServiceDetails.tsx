
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

interface Service {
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
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ServiceDetails({ id }: { id: string }) {
  const router = useRouter();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleRequestBooking = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      toast.error("Please sign in to request a repair service.", {
        duration: 4000,
      });

      router.push(
        `/sign-in?redirect=${encodeURIComponent(`/services/${id}/book`)}`
      );

      return;
    }

    router.push(`/services/${id}/book`);
  };

  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await fetch(`${API_URL}/api/services/${id}`);

        if (!response.ok) {
          throw new Error("Service not found");
        }

        const data = await response.json();
        setService(data);
      } catch (error) {
        console.error("Service details error:", error);
        setError("Unable to load this service. It may no longer be available.");
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        Loading service details...
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Service Not Found
        </h2>
        <p className="mt-3 text-gray-500">
          {error || "This service is not available."}
        </p>
        <Link
          href="/services"
          className="mt-6 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          Browse Services
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <Link
          href="/services"
          className="font-semibold text-emerald-700 hover:text-emerald-800"
        >
          ← Back to Services
        </Link>

        <div className="mt-8 grid gap-10 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
          <div>
            <img
              src={service.image}
              alt={service.title}
              className="h-80 w-full rounded-2xl object-cover md:h-[480px]"
            />
          </div>

          <div className="flex flex-col justify-center">
            <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {service.category}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              {service.title}
            </h1>

            <p className="mt-5 leading-8 text-gray-600">
              {service.description}
            </p>

            <div className="mt-8 rounded-2xl bg-gray-50 p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Service Information
              </h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Starting Price</span>
                  <span className="font-bold text-gray-900">
                    ${service.basePrice}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Estimated Duration</span>
                  <span className="font-semibold text-gray-900">
                    {service.estimatedDuration} minutes
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Service Mode</span>
                  <span className="font-semibold text-gray-900">
                    {service.serviceMode}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Service Area</span>
                  <span className="text-right font-semibold text-gray-900">
                    {service.serviceArea}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900">Your Technician</h2>
              <p className="mt-3 font-semibold text-gray-800">
                {service.technicianName}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {service.technicianEmail}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRequestBooking}
              className="mt-8 block w-full rounded-xl bg-emerald-600 px-6 py-4 text-center font-bold text-white transition hover:bg-emerald-700"
            >
              Request This Service
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
