import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center rounded-2xl border p-8 shadow-lg">
        <h1 className="text-2xl font-bold mb-3">
          Payment Cancelled
        </h1>

        <p className="mb-6">
          Your payment was not completed. You can try again from your bookings.
        </p>

        <Link
          href="/dashboard/customer"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white"
        >
          Back to My Bookings
        </Link>
      </div>
    </main>
  );
}