"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestAuthPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "technician">("customer");
  const [message, setMessage] = useState("");

  const handleRegister = async () => {
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      role,
    });

    setMessage(error?.message ?? "Registration successful!");
  };

  const handleLogin = async () => {
    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    setMessage(error?.message ?? "Login successful!");
  };

 const handleToken = async () => {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    setMessage(error?.message ?? "Token generation failed");
    return;
  }

  const response = await fetch(
    "http://localhost:5000/api/test/technician",
    {
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
    }
  );

  const result = await response.json();
  setMessage(JSON.stringify(result));
};

  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">FixMate Auth Test</h1>

      <input
        className="w-full rounded border p-2"
        placeholder="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        className="w-full rounded border p-2"
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="w-full rounded border p-2"
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <select
        className="w-full rounded border p-2"
        value={role}
        onChange={(e) =>
          setRole(e.target.value as "customer" | "technician")
        }
      >
        <option value="customer">Customer</option>
        <option value="technician">Technician</option>
      </select>

      <button
        className="rounded bg-blue-600 px-4 py-2 text-white"
        onClick={handleRegister}
      >
        Register
      </button>

      <button
        className="rounded bg-green-600 px-4 py-2 text-white"
        onClick={handleLogin}
      >
        Login
      </button>

      <button
        className="rounded bg-gray-800 px-4 py-2 text-white"
        onClick={handleToken}
      >
        Generate JWT
      </button>

      <p className="break-all">{message}</p>
    </main>
  );
}