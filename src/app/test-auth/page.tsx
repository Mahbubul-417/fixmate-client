"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestAuthPage() {
  const [message, setMessage] = useState("");

  const handleCreateService = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      setMessage(error?.message ?? "Token generation failed");
      return;
    }

    const response = await fetch(
      "http://localhost:5000/api/services",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          title: "Laptop Repair",
          category: "Electronics",
          description: "Laptop hardware and software repair service.",
          image: "https://placehold.co/600x400",
          basePrice: 800,
          estimatedDuration: 60,
          serviceMode: "both",
          serviceArea: "Dhaka",
        }),
      }
    );

    const result = await response.json();
    setMessage(JSON.stringify(result));
  };

  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">FixMate Service API Test</h1>

      <button
        className="rounded bg-blue-600 px-4 py-2 text-white"
        onClick={handleCreateService}
      >
        Create Test Service
      </button>

      <p className="break-all">{message}</p>
    </main>
  );
}