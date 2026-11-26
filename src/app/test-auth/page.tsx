"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestAuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleRegister = async () => {
    const { error } = await authClient.signUp.email({
      name: "FixMate Test Customer",
      email,
      password,
    });

    if (error) {
      setMessage(error.message || "Registration failed");
      return;
    }

    setMessage("Registration successful!");
  };

  const handleLogin = async () => {
    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    if (error) {
      setMessage(error.message || "Login failed");
      return;
    }

    setMessage("Login successful!");
  };

  const handleToken = async () => {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    setMessage(error?.message || "Token generation failed");
    return;
  }

  try {
    const response = await fetch("http://localhost:5000/api/test/customer", {
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
    });

    const result = await response.json();

    setMessage(
      response.ok
        ? JSON.stringify(result)
        : result.message
    );
  } catch {
    setMessage("Could not connect to backend");
  }
};

  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">FixMate Auth Test</h1>

      <input
        className="w-full rounded border p-2"
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="w-full rounded border p-2"
        placeholder="Password (minimum 6 characters)"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button className="rounded bg-blue-600 px-4 py-2 text-white" onClick={handleRegister}>
        Register
      </button>

      <button className="rounded bg-green-600 px-4 py-2 text-white" onClick={handleLogin}>
        Login
      </button>

      <button className="rounded bg-gray-800 px-4 py-2 text-white" onClick={handleToken}>
        Generate JWT
      </button>

      <p>{message}</p>
    </main>
  );
}