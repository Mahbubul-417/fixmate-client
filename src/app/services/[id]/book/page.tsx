
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Suspense,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Service {
  _id: string;
  title: string;
  basePrice: number;
}

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function BookingForm() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const checkAuthenticationAndFetchService = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          toast.error("Please sign in to request a repair service.", {
            duration: 4000,
          });

          router.replace(
            `/sign-in?redirect=${encodeURIComponent(`/services/${id}/book`)}`
          );
          return;
        }

        const response = await fetch(`${API_URL}/api/services/${id}`);

        if (!response.ok) {
          throw new Error("Service not found");
        }

        const serviceData = await response.json();

        if (active) {
          setService(serviceData);
        }
      } catch (error) {
        console.error("Booking page error:", error);

        if (active) {
          toast.error("Unable to load this service.", {
            duration: 4000,
          });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkAuthenticationAndFetchService();

    return () => {
      active = false;
    };
  }, [id, router]);

  const handleBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (problemDescription.trim().length < 20) {
      toast.error(
        "Please describe your problem using at least 20 characters.",
        { duration: 4000 }
      );
      return;
    }

    setSubmitting(true);

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        toast.error("Please sign in to request a repair service.", {
          duration: 4000,
        });

        router.push(
          `/sign-in?redirect=${encodeURIComponent(`/services/${id}/book`)}`
        );
        return;
      }

      const response = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          serviceId: id,
          customerPhone,
          address,
          preferredDate,
          problemDescription,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Booking request failed");
      }

      toast.success("Your repair request was submitted successfully!", {
        duration: 4000,
      });

      router.push("/dashboard/customer");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        { duration: 4000 }
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
        Loading booking form...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Service Not Found
        </h2>

        <Link
          href="/services"
          className="mt-6 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white"
        >
          Browse Services
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/services/${id}`}
          className="font-semibold text-emerald-700 hover:text-emerald-800"
        >
          ← Back to Service Details
        </Link>

        <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm sm:p-10">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
              Book a Repair
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-gray-900">
              Request This Service
            </h1>

            <p className="mt-3 text-gray-500">{service.title}</p>

            <p className="mt-2 font-semibold text-gray-700">
              Starting Price: ${service.basePrice}
            </p>
          </div>

          <form onSubmit={handleBooking} className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Phone Number
              </label>

              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(event) =>
                  setCustomerPhone(event.target.value)
                }
                placeholder="Enter your phone number"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Service Address
              </label>

              <textarea
                required
                rows={3}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter your full address"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Preferred Date
              </label>

              <input
                type="date"
                required
                min={getLocalDate()}
                value={preferredDate}
                onChange={(event) =>
                  setPreferredDate(event.target.value)
                }
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Describe Your Problem
              </label>

              <textarea
                required
                minLength={20}
                rows={5}
                value={problemDescription}
                onChange={(event) =>
                  setProblemDescription(event.target.value)
                }
                placeholder="Explain what needs to be repaired..."
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />

              <p className="mt-2 text-xs text-gray-500">
                Please enter at least 20 characters.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-600 px-6 py-4 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Submitting Request..."
                : "Submit Repair Request"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
          Loading booking page...
        </div>
      }
    >
      <BookingForm />
    </Suspense>
  );
}
