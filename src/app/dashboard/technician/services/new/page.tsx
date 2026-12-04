
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

export default function NewServicePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    image: "",
    basePrice: "",
    estimatedDuration: "",
    serviceMode: "Home Visit",
    serviceArea: "",
  });

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    if (!IMGBB_API_KEY) {
      toast.error("Image upload configuration is missing.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setError("");

    try {
      const imageData = new FormData();
      imageData.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
        {
          method: "POST",
          body: imageData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Image upload failed. Please try again.");
      }

      setForm((current) => ({
        ...current,
        image: result.data.url,
      }));

      toast.success("Image uploaded successfully!");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Image upload failed.";

      toast.error(message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (uploading) {
      toast.error("Please wait for the image upload to finish.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          ...form,
          basePrice: Number(form.basePrice),
          estimatedDuration: Number(form.estimatedDuration),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit service.");
      }

      const message =
        "Service submitted successfully! Waiting for admin approval.";

      setSuccess(message);
      toast.success(message);

      setTimeout(() => {
        router.push("/dashboard/technician");
      }, 2000);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-600";

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="font-semibold text-emerald-600">TECHNICIAN PANEL</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Create New Service
          </h1>
          <p className="mt-2 text-gray-500">
            Add your repair service and submit it for admin approval.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label className="mb-2 block font-semibold">Service Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Refrigerator Repair"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select category</option>
              <option value="AC Repair">AC Repair</option>
              <option value="Refrigerator Repair">Refrigerator Repair</option>
              <option value="Washing Machine Repair">Washing Machine Repair</option>
              <option value="TV Repair">TV Repair</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Electrical">Electrical</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your repair service..."
              className={inputClass}
              rows={4}
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Service Image</label>

            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <input
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                placeholder="Paste image URL"
                className={`${inputClass} flex-1`}
                required
              />
              <span className="text-sm font-semibold text-gray-500">OR</span>
              
              <label className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700">
                {uploading ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Paste an image URL or upload an image (maximum 5MB).
            </p>

            {form.image && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Image Preview
                </p>
                <img
                  src={form.image}
                  alt="Service preview"
                  className="h-40 w-full rounded-lg border border-gray-200 object-cover sm:w-64"
                />
              </div>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-semibold">
                Starting Price ($)
              </label>
              <input
                name="basePrice"
                type="number"
                min="0.01"
                step="0.01"
                value={form.basePrice}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Estimated Duration (Hours)
              </label>
              <input
                name="estimatedDuration"
                type="number"
                min="1"
                step="1"
                value={form.estimatedDuration}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Service Mode</label>
            <select
              name="serviceMode"
              value={form.serviceMode}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Home Visit">Home Visit</option>
              <option value="Shop Drop-off">Shop Drop-off</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Service Area</label>
            <input
              name="serviceArea"
              value={form.serviceArea}
              onChange={handleChange}
              placeholder="e.g. Mirpur, Dhaka"
              className={inputClass}
              required
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || uploading}
            className="w-full rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Service"}
          </button>
        </form>
      </div>
    </main>
  );
}
