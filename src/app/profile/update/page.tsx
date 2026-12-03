
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

function ProfileForm({
    initialName,
    initialImage,
    email,
}: {
    initialName: string;
    initialImage: string;
    email: string;
}) {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState(initialName);
    const [image, setImage] = useState(initialImage);
    const [preview, setPreview] = useState(initialImage);
    const [uploading, setUploading] = useState(false);

    const handleImageChange = (file?: File) => {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5MB.");
            return;
        }

        setImage("");
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error("Name is required.");
            return;
        }

        setUploading(true);

        try {
            const file = fileInputRef.current?.files?.[0];
            let imageUrl = image;

            if (file) {
                const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

                if (!apiKey) {
                    throw new Error("ImgBB API key is missing.");
                }

                const formData = new FormData();
                formData.append("image", file);

                const response = await fetch(
                    `https://api.imgbb.com/1/upload?key=${apiKey}`,
                    {
                        method: "POST",
                        body: formData,
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error("Image upload failed.");
                }

                imageUrl = result.data.url;
            }

            const { error } = await authClient.updateUser({
                name: name.trim(),
                image: imageUrl || null,
            });

            if (error) {
                throw new Error(error.message || "Profile update failed.");
            }

            await authClient.getSession();

            toast.success("Profile updated successfully.");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Something went wrong."
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <main className="min-h-screen px-4 py-12">
            <div className="mx-auto max-w-lg rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
                <h1 className="mb-2 text-2xl font-bold">Edit Profile</h1>

                <p className="mb-6 text-sm text-base-content/60">
                    Update your name and profile photo.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex flex-col items-center gap-3">
                        {preview ? (
                            <img
                                src={preview}
                                alt="Profile preview"
                                className="h-28 w-28 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-content">
                                {name.charAt(0).toUpperCase() || "U"}
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageChange(e.target.files?.[0])}
                            className="file-input file-input-bordered w-full"
                        />

                        <p className="text-xs text-base-content/60">
                            Maximum image size: 5MB
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="input input-bordered w-full"
                            placeholder="Enter your name"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            className="input input-bordered w-full"
                            disabled
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="btn btn-outline btn-primary flex-1 transition-all duration-200 hover:scale-105 hover:bg-primary hover:text-primary-content hover:shadow-lg"
                            disabled={uploading}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="btn btn-primary flex-1 transition-all duration-200 hover:scale-105 hover:brightness-90 hover:shadow-lime-lg bg-green-700 text-amber-50"
                            disabled={uploading}
                        >
                            {uploading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function UpdateProfilePage() {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/sign-in");
        }
    }, [isPending, session, router]);

    if (isPending || !session) {
        return <div className="py-20 text-center">Loading...</div>;
    }

    return (
        <ProfileForm
            key={session.user.id}
            initialName={session.user.name || ""}
            initialImage={session.user.image || ""}
            email={session.user.email}
        />
    );
}
