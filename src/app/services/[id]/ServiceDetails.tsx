"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ServiceDetails({ id }: { id: string }) {
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [problemDescription, setProblemDescription] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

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

  const handleBooking = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setBookingMessage("");
    setBookingError("");

    if (problemDescription.trim().length < 20) {
      const message =
        "Please describe your problem using at least 20 characters.";
      setBookingError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        toast.error("Please sign in to request a repair service.");
        window.location.href = `/sign-in?redirect=${encodeURIComponent(`/services/${id}`)}`;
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

      const message = "Your repair request was submitted successfully!";
      setBookingMessage(
        `${message} Booking ID: ${result.bookingId}`
      );
      toast.success(message);

      setCustomerPhone("");
      setAddress("");
      setPreferredDate("");
      setProblemDescription("");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setBookingError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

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

            <a
              href="#booking-form"
              className="mt-8 block rounded-xl bg-emerald-600 px-6 py-4 text-center font-bold text-white transition hover:bg-emerald-700"
            >
              Request This Service
            </a>
          </div>
        </div>

        <section
          id="booking-form"
          className="mx-auto mt-12 max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10"
        >
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-600">
              Book a Repair
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-gray-900">
              Request This Service
            </h2>
            <p className="mt-3 text-gray-500">
              Provide your contact information and describe your repair problem.
            </p>
          </div>

          {bookingMessage && (
            <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              {bookingMessage}
            </div>
          )}

          {bookingError && (
            <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
              {bookingError}
            </div>
          )}

          <form onSubmit={handleBooking} className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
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
                onChange={(event) => setPreferredDate(event.target.value)}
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
              {submitting ? "Submitting Request..." : "Submit Repair Request"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}