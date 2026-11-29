"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Verifying your payment...");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const sessionId = searchParams.get("session_id");

        if (!sessionId) {
          throw new Error("Payment session ID is missing.");
        }

        const { data } = await authClient.token();

        if (!data?.token) {
          throw new Error("Please sign in to verify your payment.");
        }

        const response = await fetch(
          `${API_URL}/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`,
          {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Payment verification failed.");
        }

        setSuccess(true);
        setMessage("Your payment was completed successfully!");
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      }
    };

    verifyPayment();
  }, [searchParams]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center rounded-2xl border p-8 shadow-lg">
        <div className="text-5xl mb-4">
          {success ? "✓" : "…"}
        </div>

        <h1 className="text-2xl font-bold mb-3">
          {success ? "Payment Successful!" : "Payment Verification"}
        </h1>

        <p className="mb-6">{message}</p>

        {success && (
          <Link
            href="/dashboard/customer"
            className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white"
          >
            Go to My Bookings
          </Link>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p className="text-center py-20">Loading...</p>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}